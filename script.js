class Maze {
    constructor(size) {
        this.size = size;
        this.grid = [];
        this.canvas = document.getElementById('mazeCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.updateCanvasSize();
        this.initGrid();
    }
    
    // 更新canvas尺寸和cellSize
    updateCanvasSize() {
        // 获取容器宽度以确定canvas尺寸
        const container = this.canvas.parentElement;
        const containerWidth = container.clientWidth;
        
        // 设置canvas尺寸为正方形，并确保不超过容器宽度
        const size = Math.min(containerWidth * 0.95, 500); // 最大500px
        this.canvas.width = size;
        this.canvas.height = size;
        
        // 计算cellSize
        this.cellSize = size / this.size;
    }

    // 初始化网格
    initGrid() {
        this.grid = [];
        for (let i = 0; i < this.size; i++) {
            this.grid[i] = [];
            for (let j = 0; j < this.size; j++) {
                this.grid[i][j] = {
                    row: i,
                    col: j,
                    walls: { top: true, right: true, bottom: true, left: true },
                    visited: false
                };
            }
        }
    }

    // 获取单元格
    getCell(row, col) {
        if (row >= 0 && row < this.size && col >= 0 && col < this.size) {
            return this.grid[row][col];
        }
        return null;
    }

    // 获取邻居单元格
    getNeighbors(cell) {
        const neighbors = [];
        const directions = [
            { row: -1, col: 0, wall: 'top' },      // 上
            { row: 0, col: 1, wall: 'right' },     // 右
            { row: 1, col: 0, wall: 'bottom' },    // 下
            { row: 0, col: -1, wall: 'left' }      // 左
        ];

        for (const dir of directions) {
            const neighbor = this.getCell(cell.row + dir.row, cell.col + dir.col);
            if (neighbor && !neighbor.visited) {
                neighbors.push({
                    cell: neighbor,
                    wall: dir.wall
                });
            }
        }

        return neighbors;
    }

    // 移除墙壁
    removeWalls(current, next, wall) {
        current.walls[wall] = false;
        
        // 移除相邻单元格的对应墙壁
        switch (wall) {
            case 'top':
                next.walls.bottom = false;
                break;
            case 'right':
                next.walls.left = false;
                break;
            case 'bottom':
                next.walls.top = false;
                break;
            case 'left':
                next.walls.right = false;
                break;
        }
    }

    // 生成迷宫（随机深度优先搜索）
    async generate(onProgress) {
        const stack = [];
        const startCell = this.grid[0][0];
        startCell.visited = true;
        stack.push(startCell);

        while (stack.length > 0) {
            const current = stack[stack.length - 1];
            const neighbors = this.getNeighbors(current);

            if (neighbors.length > 0) {
                // 随机选择一个邻居
                const randomIndex = Math.floor(Math.random() * neighbors.length);
                const { cell: next, wall } = neighbors[randomIndex];
                
                // 移除墙壁
                this.removeWalls(current, next, wall);
                
                // 标记为已访问并压入栈
                next.visited = true;
                stack.push(next);
                
                // 回调更新进度
                if (onProgress) await onProgress();
            } else {
                // 回溯
                stack.pop();
            }
        }
    }

    // 绘制背景纹理
    drawBackground() {
        // 创建渐变背景
        const gradient = this.ctx.createLinearGradient(0, 0, this.canvas.width, this.canvas.height);
        gradient.addColorStop(0, '#1a1a2e');
        gradient.addColorStop(1, '#16213e');
        
        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // 添加微妙的纹理
        this.ctx.fillStyle = 'rgba(100, 100, 150, 0.05)';
        for (let i = 0; i < 100; i++) {
            const x = Math.random() * this.canvas.width;
            const y = Math.random() * this.canvas.height;
            const radius = Math.random() * 2;
            this.ctx.beginPath();
            this.ctx.arc(x, y, radius, 0, Math.PI * 2);
            this.ctx.fill();
        }
    }
    
    // 绘制动态光点
    drawBackgroundStars() {
        if (!this.stars) {
            // 初始化星星数组
            this.stars = [];
            for (let i = 0; i < 50; i++) {
                this.stars.push({
                    x: Math.random() * this.canvas.width,
                    y: Math.random() * this.canvas.height,
                    size: Math.random() * 2 + 1,
                    opacity: Math.random(),
                    speed: Math.random() * 0.02 + 0.005
                });
            }
        }
        
        // 更新并绘制星星
        this.ctx.fillStyle = '#ffffff';
        for (let i = 0; i < this.stars.length; i++) {
            const star = this.stars[i];
            
            // 更新透明度
            star.opacity += star.speed;
            if (star.opacity > 1 || star.opacity < 0) {
                star.speed = -star.speed;
                star.opacity = Math.max(0, Math.min(1, star.opacity));
            }
            
            // 绘制星星
            this.ctx.globalAlpha = star.opacity;
            this.ctx.beginPath();
            this.ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
            this.ctx.fill();
        }
        this.ctx.globalAlpha = 1;
    }
    
    // 绘制迷宫
    draw() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        // 绘制背景
        this.drawBackground();
        this.drawBackgroundStars();
        
        for (let i = 0; i < this.size; i++) {
            for (let j = 0; j < this.size; j++) {
                const cell = this.grid[i][j];
                const x = j * this.cellSize;
                const y = i * this.cellSize;
                
                // 绘制墙壁
                this.ctx.strokeStyle = '#ffffff';
                this.ctx.lineWidth = 3;
                
                if (cell.walls.top) {
                    this.ctx.beginPath();
                    this.ctx.moveTo(x, y);
                    this.ctx.lineTo(x + this.cellSize, y);
                    this.ctx.stroke();
                }
                
                if (cell.walls.right) {
                    this.ctx.beginPath();
                    this.ctx.moveTo(x + this.cellSize, y);
                    this.ctx.lineTo(x + this.cellSize, y + this.cellSize);
                    this.ctx.stroke();
                }
                
                if (cell.walls.bottom) {
                    this.ctx.beginPath();
                    this.ctx.moveTo(x, y + this.cellSize);
                    this.ctx.lineTo(x + this.cellSize, y + this.cellSize);
                    this.ctx.stroke();
                }
                
                if (cell.walls.left) {
                    this.ctx.beginPath();
                    this.ctx.moveTo(x, y);
                    this.ctx.lineTo(x, y + this.cellSize);
                    this.ctx.stroke();
                }
            }
        }
        
        // 绘制入口和出口
        this.ctx.fillStyle = '#00ff00';
        this.ctx.fillRect(0, 0, this.cellSize / 3, this.cellSize / 3);
        
        this.ctx.fillStyle = '#ff0000';
        this.ctx.fillRect(
            this.canvas.width - this.cellSize / 3, 
            this.canvas.height - this.cellSize / 3, 
            this.cellSize / 3, 
            this.cellSize / 3
        );
    }

    // 获取单元格坐标
    getCellCoordinates(x, y) {
        const col = Math.floor(x / this.cellSize);
        const row = Math.floor(y / this.cellSize);
        
        if (row >= 0 && row < this.size && col >= 0 && col < this.size) {
            return { row, col };
        }
        
        return null;
    }

    // 求解迷宫（广度优先搜索）
    async solve(onProgress, onComplete) {
        const queue = [];
        const visited = new Set();
        const parentMap = new Map();
        
        const startCell = this.grid[0][0];
        const endCell = this.grid[this.size - 1][this.size - 1];
        
        queue.push({ cell: startCell, path: [startCell] });
        visited.add(`${startCell.row},${startCell.col}`);
        
        while (queue.length > 0) {
            const { cell, path } = queue.shift();
            
            // 如果到达终点
            if (cell === endCell) {
                if (onComplete) await onComplete(path);
                return path;
            }
            
            // 获取可通行的邻居
            const neighbors = this.getPassableNeighbors(cell);
            
            for (const neighbor of neighbors) {
                const key = `${neighbor.row},${neighbor.col}`;
                if (!visited.has(key)) {
                    visited.add(key);
                    const newPath = [...path, neighbor];
                    parentMap.set(neighbor, cell);
                    queue.push({ cell: neighbor, path: newPath });
                    
                    // 回调更新进度
                    if (onProgress) await onProgress(newPath);
                }
            }
        }
        
        return null;
    }

    // 获取可通行的邻居
    getPassableNeighbors(cell) {
        const neighbors = [];
        
        // 上
        if (!cell.walls.top) {
            const neighbor = this.getCell(cell.row - 1, cell.col);
            if (neighbor) neighbors.push(neighbor);
        }
        
        // 右
        if (!cell.walls.right) {
            const neighbor = this.getCell(cell.row, cell.col + 1);
            if (neighbor) neighbors.push(neighbor);
        }
        
        // 下
        if (!cell.walls.bottom) {
            const neighbor = this.getCell(cell.row + 1, cell.col);
            if (neighbor) neighbors.push(neighbor);
        }
        
        // 左
        if (!cell.walls.left) {
            const neighbor = this.getCell(cell.row, cell.col - 1);
            if (neighbor) neighbors.push(neighbor);
        }
        
        return neighbors;
    }

    // 绘制路径
    drawPath(path, color, lineWidth = 3) {
        if (path.length < 2) return;
        
        this.ctx.strokeStyle = color;
        this.ctx.lineWidth = lineWidth;
        this.ctx.lineCap = 'round';
        this.ctx.lineJoin = 'round';
        
        this.ctx.beginPath();
        const start = path[0];
        this.ctx.moveTo(
            start.col * this.cellSize + this.cellSize / 2,
            start.row * this.cellSize + this.cellSize / 2
        );
        
        for (let i = 1; i < path.length; i++) {
            const cell = path[i];
            this.ctx.lineTo(
                cell.col * this.cellSize + this.cellSize / 2,
                cell.row * this.cellSize + this.cellSize / 2
            );
        }
        
        this.ctx.stroke();
    }

    // 绘制探索过程
    drawExploration(path) {
        // 创建渐变色
        const gradient = this.ctx.createLinearGradient(0, 0, this.canvas.width, this.canvas.height);
        gradient.addColorStop(0, '#00dbde');
        gradient.addColorStop(1, '#fc00ff');
        
        this.drawPath(path, gradient, 3);
    }
}

// 页面加载完成后初始化
    document.addEventListener('DOMContentLoaded', () => {
        // 窗口大小改变时更新canvas尺寸
        window.addEventListener('resize', () => {
            if (maze) {
                maze.updateCanvasSize();
                maze.draw();
                // 如果有用户路径，重新绘制
                if (userPath.length > 0) {
                    maze.drawPath(userPath, '#00dbde', 3);
                }
            }
        });
    let maze = null;
    let animationSpeed = 50;
    
    const mazeSizeInput = document.getElementById('mazeSize');
    const sizeValue = document.getElementById('sizeValue');
    const sizeValue2 = document.getElementById('sizeValue2');
    const animationSpeedInput = document.getElementById('animationSpeed');
    const speedValue = document.getElementById('speedValue');
    const generateBtn = document.getElementById('generateBtn');
    const solveBtn = document.getElementById('solveBtn');
    const undoBtn = document.getElementById('undoBtn');
    
    // 初始化显示值
    sizeValue.textContent = mazeSizeInput.value;
    sizeValue2.textContent = mazeSizeInput.value;
    speedValue.textContent = animationSpeedInput.value;
    
    // 更新迷宫大小显示
    mazeSizeInput.addEventListener('input', () => {
        const size = mazeSizeInput.value;
        sizeValue.textContent = size;
        sizeValue2.textContent = size;
    });
    
    // 更新动画速度显示
    animationSpeedInput.addEventListener('input', () => {
        animationSpeed = parseInt(animationSpeedInput.value);
        speedValue.textContent = animationSpeed;
    });
    
    // 生成迷宫
    generateBtn.addEventListener('click', async () => {
        const size = parseInt(mazeSizeInput.value);
        maze = new Maze(size);
        
        generateBtn.disabled = true;
        solveBtn.disabled = true;
        
        // 生成迷宫并更新进度
        await maze.generate(async () => {
            maze.draw();
            await new Promise(resolve => setTimeout(resolve, animationSpeed));
        });
        
        // 绘制最终迷宫
        maze.draw();
        solveBtn.disabled = false;
        generateBtn.disabled = false;
    });
    
    // 求解迷宫
    solveBtn.addEventListener('click', async () => {
        if (!maze) return;
        
        solveBtn.disabled = true;
        generateBtn.disabled = true;
        
        // 求解迷宫并显示探索过程
        const solution = await maze.solve(
            async (path) => {
                maze.draw();
                maze.drawExploration(path);
                await new Promise(resolve => setTimeout(resolve, animationSpeed / 2));
            },
            async (path) => {
                // 绘制最终路径
                maze.draw();
                maze.drawPath(path, '#ffcc00', 4);
            }
        );
        
        solveBtn.disabled = false;
        generateBtn.disabled = false;
    });
    
    // 用户交互解谜
    let isUserSolving = false;
    let userPath = [];
    let solutionPath = null;
    
    // 添加重置按钮功能
    generateBtn.addEventListener('click', () => {
        userPath = [];
        solutionPath = null;
        undoBtn.disabled = true;
    });
    
    // 添加撤销按钮功能
    undoBtn.addEventListener('click', () => {
        if (userPath.length > 1) {
            // 移除路径中的最后一个单元格
            userPath.pop();
            
            // 重新绘制迷宫和路径
            maze.draw();
            maze.drawPath(userPath, '#00dbde', 3);
            
            // 如果路径只剩一个起点，禁用撤销按钮
            if (userPath.length <= 1) {
                undoBtn.disabled = true;
            }
        }
    });
    
    // 添加鼠标点击事件监听器
    mazeCanvas.addEventListener('click', async (event) => {
        if (!maze || isUserSolving) return;
        
        // 获取点击位置的单元格
        const rect = mazeCanvas.getBoundingClientRect();
        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;
        
        const cellCoords = maze.getCellCoordinates(x, y);
        if (!cellCoords) return;
        
        // 如果是第一次点击，设置为起点
        if (userPath.length === 0) {
            userPath.push(maze.grid[0][0]); // 起点固定为左上角
            maze.draw();
            undoBtn.disabled = false; // 启用撤销按钮
        }
        
        // 获取当前路径的最后一个单元格
        const currentCell = userPath[userPath.length - 1];
        
        // 检查点击的单元格是否是当前单元格的邻居且可通行
        const neighbors = maze.getPassableNeighbors(currentCell);
        const clickedCell = maze.grid[cellCoords.row][cellCoords.col];
        
        const isNeighbor = neighbors.some(neighbor => 
            neighbor.row === clickedCell.row && neighbor.col === clickedCell.col);
        
        if (isNeighbor) {
            // 检查是否已经访问过该单元格
            const alreadyVisited = userPath.some(cell => 
                cell.row === clickedCell.row && cell.col === clickedCell.col);
            
            if (!alreadyVisited) {
                // 添加到路径中
                userPath.push(clickedCell);
                
                // 绘制路径
                maze.draw();
                maze.drawPath(userPath, '#00dbde', 3);
                
                // 启用撤销按钮
                undoBtn.disabled = false;
                
                // 检查是否到达终点
                const endCell = maze.grid[maze.size - 1][maze.size - 1];
                if (clickedCell.row === endCell.row && clickedCell.col === endCell.col) {
                    // 用户成功解谜
                    maze.draw();
                    maze.drawPath(userPath, '#ffcc00', 4);
                    alert('恭喜你成功解开了迷宫！');
                }
            } else {
                // 如果点击的是路径中的前一个单元格，则回退
                const prevIndex = userPath.findIndex((cell, index) => 
                    index === userPath.length - 2 && 
                    cell.row === clickedCell.row && 
                    cell.col === clickedCell.col);
                
                if (prevIndex !== -1) {
                    userPath.pop();
                    maze.draw();
                    maze.drawPath(userPath, '#00dbde', 3);
                    
                    // 如果路径只剩一个起点，禁用撤销按钮
                    if (userPath.length <= 1) {
                        undoBtn.disabled = true;
                    }
                }
            }
        }
    });
});