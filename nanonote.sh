#!/bin/bash

# NanoNote 服务管理脚本
# 用法: ./nanonote.sh [start|stop|status|build]

PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
WEB_DIR="$PROJECT_DIR/web"
PID_FILE="$PROJECT_DIR/.nanonote.pid"
LOG_FILE="$PROJECT_DIR/.nanonote.log"

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# 检查 web 目录是否存在
check_project() {
    if [ ! -d "$WEB_DIR" ]; then
        echo -e "${RED}错误: 找不到 web 目录 $WEB_DIR${NC}"
        echo "请确保此脚本放在 nanonote 项目根目录"
        exit 1
    fi
}

# 检查 node_modules 是否存在
check_dependencies() {
    if [ ! -d "$WEB_DIR/node_modules" ]; then
        echo -e "${YELLOW}依赖未安装，正在安装...${NC}"
        cd "$WEB_DIR" || exit 1
        npm install
        if [ $? -ne 0 ]; then
            echo -e "${RED}依赖安装失败${NC}"
            exit 1
        fi
        echo -e "${GREEN}依赖安装完成${NC}"
    fi
}

# 获取运行状态
get_status() {
    if [ -f "$PID_FILE" ]; then
        PID=$(cat "$PID_FILE")
        if ps -p "$PID" > /dev/null 2>&1; then
            return 0  # 正在运行
        else
            rm -f "$PID_FILE"
            return 1  # 未运行
        fi
    fi
    return 1  # 未运行
}

# 启动开发服务器
start_dev() {
    check_project
    check_dependencies

    if get_status; then
        echo -e "${YELLOW}NanoNote 已经在运行中 (PID: $(cat "$PID_FILE"))${NC}"
        echo -e "访问地址: ${BLUE}http://localhost:5173${NC}"
        return 0
    fi

    echo -e "${BLUE}正在启动 NanoNote 开发服务器...${NC}"
    cd "$WEB_DIR" || exit 1

    # 启动服务并重定向输出到日志文件
    nohup npm run dev > "$LOG_FILE" 2>&1 &
    PID=$!
    echo $PID > "$PID_FILE"

    # 等待服务启动
    echo -e "${BLUE}等待服务启动...${NC}"
    for i in {1..30}; do
        if ps -p "$PID" > /dev/null 2>&1; then
            if grep -q "Local:" "$LOG_FILE" 2>/dev/null; then
                echo -e "${GREEN}NanoNote 启动成功！${NC}"
                echo -e "访问地址: ${BLUE}http://localhost:5173${NC}"
                echo -e "日志文件: $LOG_FILE"
                return 0
            fi
        else
            echo -e "${RED}启动失败，请检查日志: $LOG_FILE${NC}"
            rm -f "$PID_FILE"
            return 1
        fi
        sleep 1
    done

    echo -e "${YELLOW}服务启动中，请稍后查看日志: $LOG_FILE${NC}"
    echo -e "访问地址: ${BLUE}http://localhost:5173${NC}"
}

# 启动生产服务器
start_prod() {
    check_project
    check_dependencies

    if get_status; then
        echo -e "${YELLOW}NanoNote 已经在运行中 (PID: $(cat "$PID_FILE"))${NC}"
        echo -e "访问地址: ${BLUE}http://localhost:3000${NC}"
        return 0
    fi

    echo -e "${BLUE}正在构建生产版本...${NC}"
    cd "$WEB_DIR" || exit 1
    npm run build
    if [ $? -ne 0 ]; then
        echo -e "${RED}构建失败${NC}"
        exit 1
    fi

    echo -e "${BLUE}正在启动生产服务器...${NC}"
    cd "$WEB_DIR/dist" || exit 1

    # 检查是否安装了 serve
    if ! command -v npx &> /dev/null; then
        echo -e "${RED}需要安装 Node.js 和 npx${NC}"
        exit 1
    fi

    nohup npx serve -l 3000 > "$LOG_FILE" 2>&1 &
    PID=$!
    echo $PID > "$PID_FILE"

    sleep 2
    if ps -p "$PID" > /dev/null 2>&1; then
        echo -e "${GREEN}NanoNote 生产服务器启动成功！${NC}"
        echo -e "访问地址: ${BLUE}http://localhost:3000${NC}"
        echo -e "日志文件: $LOG_FILE"
    else
        echo -e "${RED}启动失败，请检查日志: $LOG_FILE${NC}"
        rm -f "$PID_FILE"
        return 1
    fi
}

# 停止服务
stop() {
    if [ ! -f "$PID_FILE" ]; then
        echo -e "${YELLOW}NanoNote 未在运行${NC}"
        return 0
    fi

    PID=$(cat "$PID_FILE")
    echo -e "${BLUE}正在停止 NanoNote (PID: $PID)...${NC}"

    # 尝试优雅地停止
    kill "$PID" 2>/dev/null

    # 等待进程结束
    for i in {1..10}; do
        if ! ps -p "$PID" > /dev/null 2>&1; then
            echo -e "${GREEN}NanoNote 已停止${NC}"
            rm -f "$PID_FILE"
            return 0
        fi
        sleep 0.5
    done

    # 强制停止
    echo -e "${YELLOW}强制停止进程...${NC}"
    kill -9 "$PID" 2>/dev/null
    rm -f "$PID_FILE"
    echo -e "${GREEN}NanoNote 已停止${NC}"
}

# 查看状态
status() {
    if get_status; then
        PID=$(cat "$PID_FILE")
        echo -e "${GREEN}NanoNote 正在运行 (PID: $PID)${NC}"
        echo -e "项目目录: $PROJECT_DIR"
        echo -e "日志文件: $LOG_FILE"

        # 尝试检测端口
        if lsof -Pi :5173 -sTCP:LISTEN -t >/dev/null 2>&1; then
            echo -e "开发服务器端口: ${BLUE}5173${NC}"
        elif lsof -Pi :3000 -sTCP:LISTEN -t >/dev/null 2>&1; then
            echo -e "生产服务器端口: ${BLUE}3000${NC}"
        fi
    else
        echo -e "${YELLOW}NanoNote 未在运行${NC}"
    fi
}

# 查看日志
logs() {
    if [ -f "$LOG_FILE" ]; then
        tail -f "$LOG_FILE"
    else
        echo -e "${YELLOW}暂无日志文件${NC}"
    fi
}

# 帮助信息
show_help() {
    echo "NanoNote 服务管理脚本"
    echo ""
    echo "用法: $0 [命令]"
    echo ""
    echo "命令:"
    echo "  start       启动开发服务器 (默认)"
    echo "  start-dev   启动开发服务器"
    echo "  start-prod  构建并启动生产服务器"
    echo "  stop        停止服务"
    echo "  status      查看运行状态"
    echo "  logs        查看实时日志"
    echo "  build       仅构建生产版本"
    echo "  help        显示此帮助"
    echo ""
    echo "示例:"
    echo "  $0 start           # 启动开发服务器"
    echo "  $0 stop            # 停止服务"
    echo "  $0 status          # 查看状态"
}

# 主逻辑
case "${1:-start}" in
    start|start-dev)
        start_dev
        ;;
    start-prod)
        start_prod
        ;;
    stop)
        stop
        ;;
    status)
        status
        ;;
    logs)
        logs
        ;;
    build)
        check_project
        check_dependencies
        echo -e "${BLUE}正在构建生产版本...${NC}"
        cd "$WEB_DIR" || exit 1
        npm run build
        ;;
    help|-h|--help)
        show_help
        ;;
    *)
        echo -e "${RED}未知命令: $1${NC}"
        show_help
        exit 1
        ;;
esac
