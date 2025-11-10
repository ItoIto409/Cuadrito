/*
Fecha de entrega: 9 nov 2023, 11:59 pm
Desarrollar un agente que juegue cuadrito. Tiene límite de tiempo:
 1. Aquí encuentran el código del ambiente
 2. Su agente debe heredar de la clase Agent y debe sobreescribir el método compute
 3. El método de iniciar el agente recibe tres argumentos: 
    - El color con que está jugando
    - El tablero inicial del cual puede obtener el tamaño (siempre cuadrado)
    - El tiempo total de juego en milisegundos
 4. El método compute recibe dos argumentos:
    - El tablero como va 
    - El tiempo que le queda a su agente en milisegundos
 5. El método compute debe retornar una lista con tres argumentos [fila, columna, lado]. El valor del lado
 es un número 0: arriba, 1: derecha, 2.abajo, 3:izquierda 
*/

/**
 * Abstarct agent class
 */
class Agent{
    /**
     * Creates an agent
     */
    constructor(){}
    
    /**
     * Initializes the agent
     * @param color Color of the agent pieces ('R':red or 'Y':yellow)
     * @param board Initial state of the board (empty, useful for obtaaining the size (nxn))
     * @param time Total amount of time the agent has for playing all the game (milliseconds)
     */
    init(color, board, time=20000){
        this.color = color
        this.time = time
        this.size = board.length
    }

    /**
     * Determines the next play of the agent
     * @param board Current square configuration
     * @param time Remaining time the agent has for playing all the game (milliseconds)
     * @return A list with three values [row, column, side]. Parameter size can take one of the following values: 
               0 is up, 1 is right, 2 is bottom, 3 is left  
     */
    compute( board, time ){ return [0,0,0]; }
}

/*
 * A class for board operations (it is not the board but a set of operations over it)
 */
class Board{
    constructor(){}

    // Initializes a board of the given size. A board is a matrix of size*size of integers 0, .., 15, -1, or -2
    init(size){
    	var m = size-1
        var board = []
        board[0] = []
        board[0][0] = 9
        for(var j=1; j<m; j++){
	    board[0][j] = 1
	}
	board[0][m] = 3
	
        for(var i=1; i<m; i++){
            board[i] = []
            board[i][0] = 8
            for(var j=1; j<m; j++){
		board[i][j] = 0
	    }
	    board[i][m] = 2
        }
        
        board[m] = []
        board[m][0] = 12
        for(var j=1; j<m; j++){
	    board[m][j] = 4
	}
	board[m][m] = 6

        return board
    }

    // Deep clone of a board the reduce risk of damaging the real board
    clone(board){
        var size = board.length
        var b = []
        for(var i=0; i<size; i++){
            b[i] = []
            for(var j=0; j<size; j++)
                b[i][j] = board[i][j]
        }
        return b
    }

    // Determines if a line can be drawn at row r, column c, side s 
    check(board, r, c, s){
        if(board[r][c] < 0) return false
        s = 1<<s
        return ((board[r][c] & s)!=s)
    }

    // Computes all the valid moves for the given 'color'
    valid_moves(board){
        var moves = []
        var size = board.length
        for( var i=0; i<size; i++)
            for( var j=0; j<size; j++)
                for( var s=0; s<4; s++)
                    if(this.check(board, i, j, s)) moves.push([i,j,s])
        return moves
    }
    
    fill(board, i, j, color){
        if(i<0 || i==board.length || j<0 || j==board.length) return board
    	
        if(board[i][j]==15 || board[i][j] == 14){
            board[i][j] = color
            if(i>0 && board[i-1][j]>=0){
                board[i-1][j] += 4
                this.fill(board,i-1,j,color)
            }    
        }
        
        if(board[i][j]==15 || board[i][j] == 13){
            board[i][j] = color
            if(j<board.length-1 && board[i][j+1]>=0){
                board[i][j+1] += 8
                this.fill(board,i,j+1,color)
            }    
        }
        
        if(board[i][j]==15 || board[i][j]==11){
            board[i][j] = color
            if(i<board.length-1 && board[i+1][j]>=0){
                board[i+1][j] += 1
                this.fill(board,i+1,j,color)
            }    
        }
        
        if(board[i][j]==15 || board[i][j]==7){
            board[i][j] = color
            if(j>0 && board[i][j-1]>=0){
                board[i][j-1] += 2
                this.fill(board,i,j-1,color)
            }    
        }
        return board
    }

    // Computes the new board when a piece of 'color' is set at row i, column j, side s. 
    // If it is an invalid movement stops the game and declares the other 'color' as winner
    move(board, i, j, s, color){
    	if(this.check(board, i, j, s)){
    	    var ocolor = (color==-2)?-1:-2
    	    board[i][j] |= 1<<s
    	    board = this.fill(board, i, j, ocolor)
    	    if(i>0 && s==0){
      	        board[i-1][j] |= 4
    	        board = this.fill(board, i-1, j, ocolor)
    	    }
    	    if(i<board.length-1 && s==2){
      	        board[i+1][j] |= 1
    	        board = this.fill(board, i+1, j, ocolor)
    	    }
    	    if(j>0 && s==3){
      	        board[i][j-1] |= 2
    	        board = this.fill(board, i, j-1, ocolor)
    	    }
    	    
    	    if(j<board.length-1 && s==1){
      	        board[i][j+1] |= 8
    	        board = this.fill(board, i, j+1, ocolor)
    	    }
    	    return true 
    	}
    	return false
    }

    // Determines the winner of the game if available 'R': red, 'Y': yellow, ' ': none
    winner(board){
    	var cr = 0
    	var cy = 0
    	for(var i=0; i<board.length; i++)
    	  for(var j=0; j<board.length; j++)
    	  if(board[i][j]<0){
    	      if(board[i][j] == -1){ cr++ }else{ cy++ }
    	  }
    	if(cr+cy<board.length*board.length) return ' '
    	if(cr>cy) return 'R'
    	if(cy>cr) return 'Y'
        return ' '
    }

    // Draw the board on the canvas
    print(board){
        var size = board.length
        // Commands to be run (left as string to show them into the editor)
        var grid = []
        for(var i=0; i<size; i++){
            for(var j=0; j<size; j++){
                var commands = [{"command":"-"}]
                if(board[i][j] < 0){
                    if(board[i][j]==-1) commands.push({"command":"R"})
                    else commands.push({"command":"Y"})
                    commands.push({"command":"u"})
                    commands.push({"command":"r"})
                    commands.push({"command":"d"})
                    commands.push({"command":"l"})
                }else{
                    if((board[i][j]&1)==1) commands.push({"command":"u"})
                    if((board[i][j]&2)==2) commands.push({"command":"r"})
                    if((board[i][j]&4)==4) commands.push({"command":"d"})
                    if((board[i][j]&8)==8) commands.push({"command":"l"})
                }
                grid.push({"command":"translate", "y":i, "x":j, "commands":commands})
            }
        }

	var cmds = {"r":true,"x":1.0/size,"y":1.0/size,"command":"fit", "commands":grid}
        Konekti.client['canvas'].setText(cmds)
    }
}

/*
 * Player's Code (Must inherit from Agent: It is mandatory the inheritance process) 
 * This is an example of a rangom player agent
 *
 */
class RandomPlayer extends Agent{
    constructor(){ 
        super() 
        this.board = new Board()
    }

    compute(board, time){
        // Always cheks the current board status since opponent move can change several squares in the board
        var moves = this.board.valid_moves(board)
        // Randomly picks one available move
        var index = Math.floor(moves.length * Math.random())
        for(var i=0; i<50000000; i++){} // Making it very slow to test time restriction
        for(var i=0; i<50000000; i++){} // Making it very slow to test time restriction
        return moves[index]
    }
}

class DotsAndBoxesAgent extends Agent {
    constructor() {
        super();
        this.boardOps = new Board(); // Objeto para operaciones de tablero
        this.playerColorValue = 0;   // Se inicializa en init
        this.opponentColorValue = 0; // Se inicializa en init
        this.MAX_DEPTH = 3;          // Profundidad máxima de búsqueda Minimax/Megamax
    }

    init(color, board, time = 20000) {
        super.init(color, board, time);
        this.playerColorValue = (color === 'R') ? -1 : -2;
        this.opponentColorValue = (color === 'R') ? -2 : -1;
    }

    simulateMove(board, move, playerColorValue) {
        const newBoard = this.boardOps.clone(board);
        const initialScore = this.countScore(board, playerColorValue);
        
        // Realiza el movimiento en el nuevo tablero
        this.boardOps.move(newBoard, move[0], move[1], move[2], playerColorValue);
        
        const newScore = this.countScore(newBoard, playerColorValue);
        const captured = newScore > initialScore;
        
        return { board: newBoard, captured: captured };
    }


    /**
     * Implementación de Minimax con Alpha-Beta Pruning, manejando la repetición de turno tras una captura.
     */
    minimax(board, depth, alpha, beta, isMaximizingPlayer) {
        // 1. Condición de Parada
        if (depth === 0 || this.boardOps.winner(board) !== ' ') {
            return { score: this.evaluate(board), move: null };
        }

        const validMoves = this.boardOps.valid_moves(board);
        if (validMoves.length === 0) {
            return { score: this.evaluate(board), move: null };
        }

        let bestMove = null;
        const ply = isMaximizingPlayer ? this.playerColorValue : this.opponentColorValue;
        
        if (isMaximizingPlayer) {
            let maxEval = -Infinity;
            for (const move of validMoves) {
                const { board: nextBoard, captured } = this.simulateMove(board, move, ply);
                const nextIsMaximizing = captured ? true : false;
                
                const evaluation = this.minimax(nextBoard, depth - 1, alpha, beta, nextIsMaximizing).score;
                
                if (evaluation > maxEval) {
                    maxEval = evaluation;
                    bestMove = move;
                }
                alpha = Math.max(alpha, maxEval);
                if (beta <= alpha) {
                    break; 
                }
            }
            return { score: maxEval, move: bestMove };
            
        } else {
            let minEval = Infinity;
            for (const move of validMoves) {
                const { board: nextBoard, captured } = this.simulateMove(board, move, ply);
                const nextIsMaximizing = captured ? false : true;

                const evaluation = this.minimax(nextBoard, depth - 1, alpha, beta, nextIsMaximizing).score;
                
                if (evaluation < minEval) {
                    minEval = evaluation;
                    bestMove = move;
                }
                beta = Math.min(beta, minEval);
                if (beta <= alpha) {
                    break; 
                }
            }
            return { score: minEval, move: bestMove };
        }
    }

    compute(board, time) {
        const currentBoard = this.boardOps.clone(board);
        const validMoves = this.boardOps.valid_moves(currentBoard);
        const winningMoves = this.findWinningMoves(currentBoard, validMoves);
        if (winningMoves.length > 0) {
            winningMoves.sort((a, b) => b.scoreIncrease - a.scoreIncrease);
            return winningMoves[0].move;
        }
        if (time < 1000) {
            this.MAX_DEPTH = 2; 
        } else if (time < 5000) {
            this.MAX_DEPTH = 3;
        } else {
            this.MAX_DEPTH = 4; 
        }

        const bestMoveResult = this.minimax(
            currentBoard, 
            this.MAX_DEPTH, 
            -Infinity, 
            Infinity, 
            true 
        );
        if (bestMoveResult.move) {
            return bestMoveResult.move;
        }

        const safeMoves = this.findSafeMoves(currentBoard, validMoves);
        if (safeMoves.length > 0) {
            const index = Math.floor(safeMoves.length * Math.random());
            return safeMoves[index];
        }

        const randomIndex = Math.floor(validMoves.length * Math.random());
        return validMoves[randomIndex];
    }

    findWinningMoves(board, validMoves) {
        const winningMoves = [];
        const initialScore = this.countScore(board, this.playerColorValue);

        for (const move of validMoves) {
            const simulatedBoard = this.boardOps.clone(board);
            const r = move[0];
            const c = move[1];
            const s = move[2];

            this.boardOps.move(simulatedBoard, r, c, s, this.playerColorValue);
            
            const newScore = this.countScore(simulatedBoard, this.playerColorValue);
            
            if (newScore > initialScore) {
                winningMoves.push({ move, scoreIncrease: newScore - initialScore });
            }
        }
        return winningMoves;
    }

    findSafeMoves(board, validMoves) {
        const safeMoves = [];
        const size = board.length;

        for (const move of validMoves) {
            const simulatedBoard = this.boardOps.clone(board);
            this.boardOps.move(simulatedBoard, move[0], move[1], move[2], this.playerColorValue);

            let createsThreat = false;
            for (let i = 0; i < size; i++) {
                for (let j = 0; j < size; j++) {
                    if (simulatedBoard[i][j] >= 0) {
                        const missingSideValue = 15 ^ simulatedBoard[i][j];
                        if (missingSideValue > 0 && (missingSideValue & (missingSideValue - 1)) === 0) {
                            createsThreat = true;
                            break;
                        }
                    }
                }
                if (createsThreat) break;
            }

            if (!createsThreat) {
                safeMoves.push(move);
            }
        }
        return safeMoves;
    }
    evaluate(board) {
        const myScore = this.countScore(board, this.playerColorValue);
        const opponentScore = this.countScore(board, this.opponentColorValue);
        let diffScore = myScore - opponentScore;
        const myThreats = this.countThreats(board, this.playerColorValue);
        const opponentThreats = this.countThreats(board, this.opponentColorValue);
        const THREAT_PENALTY_FACTOR = 1.5; 
        diffScore -= opponentThreats * THREAT_PENALTY_FACTOR; 
        return diffScore;
    }

    countThreats(board) {
        let threats = 0;
        const size = board.length;

        for (let i = 0; i < size; i++) {
            for (let j = 0; j < size; j++) {
                if (board[i][j] >= 0) {
                    const missingSideValue = 15 ^ board[i][j];
                    if (missingSideValue > 0 && (missingSideValue & (missingSideValue - 1)) === 0) {
                        threats++;
                    }
                }
            }
        }
        return threats;
    }
    countScore(board, colorValue) {
        let score = 0;
        const size = board.length;
        for (let i = 0; i < size; i++) {
            for (let j = 0; j < size; j++) {
                if (board[i][j] === colorValue) {
                    score++;
                }
            }
        }
        return score;
    }
    minimax(board, depth, alpha, beta, isMaximizingPlayer) {
        if (depth === 0 || this.boardOps.winner(board) !== ' ') {
            return { score: this.evaluate(board), move: null };
        }

        const validMoves = this.boardOps.valid_moves(board);
        if (validMoves.length === 0) {
            return { score: this.evaluate(board), move: null };
        }

        let bestMove = null;

        if (isMaximizingPlayer) {
            let maxEval = -Infinity;
            for (const move of validMoves) {
                const simulatedBoard = this.boardOps.clone(board);
                const ply = this.playerColorValue; 
                this.boardOps.move(simulatedBoard, move[0], move[1], move[2], ply);

                const evaluation = this.minimax(simulatedBoard, depth - 1, alpha, beta, false).score;
                
                if (evaluation > maxEval) {
                    maxEval = evaluation;
                    bestMove = move;
                }
                alpha = Math.max(alpha, maxEval);
                if (beta <= alpha) {
                    break; 
                }
            }
            return { score: maxEval, move: bestMove };
        } else {
            let minEval = Infinity;
            for (const move of validMoves) {
                const simulatedBoard = this.boardOps.clone(board);
                const ply = this.opponentColorValue; 
                this.boardOps.move(simulatedBoard, move[0], move[1], move[2], ply);
                const evaluation = this.minimax(simulatedBoard, depth - 1, alpha, beta, true).score;
                if (evaluation < minEval) {
                    minEval = evaluation;
                    bestMove = move;
                }
                beta = Math.min(beta, minEval);
                if (beta <= alpha) {
                    break; 
                }
            }
            return { score: minEval, move: bestMove };
        }
    }
}

class Environment extends MainClient{
	constructor(){ 
        super()
        this.board = new Board()
    }

    setPlayers(players){ this.players = players }

	// Initializes the game 
	init(){ 
        var white = Konekti.vc('R').value // Name of competitor with red pieces
        console.log(white)
        var black = Konekti.vc('Y').value // Name of competitor with yellow pieces
        var time = 1000*parseInt(Konekti.vc('time').value) // Maximum playing time assigned to a competitor (milliseconds)
        var size = parseInt(Konekti.vc('size').value) // Size of the reversi board
        
        this.size = size
        this.rb = this.board.init(size)
        this.board.print(this.rb)
        var b1 = this.board.clone(this.rb)
        var b2 = this.board.clone(this.rb)

        this.white = white
        this.black = black
        this.ptime = {'R':time, 'Y':time}
        Konekti.vc('R_time').innerHTML = ''+time
        Konekti.vc('Y_time').innerHTML = ''+time
        this.player = 'R'
        this.winner = ''

        this.players[white].init('R', b1, time)
        this.players[black].init('Y', b2, time)
    }

    // Listen to play button 
	play(){ 
        var TIME = 10
        var x = this
        var board = x.board
        x.player = 'R'
        Konekti.vc('log').innerHTML = 'The winner is...'

        x.init()
        var start = -1

        function clock(){
            if(x.winner!='') return
            if(start==-1) setTimeout(clock,TIME)
            else{
                var end = Date.now()
                var ellapsed = end - start
                var remaining = x.ptime[x.player] - ellapsed
                Konekti.vc(x.player+'_time').innerHTML = remaining
                Konekti.vc((x.player=='R'?'Y':'R')+'_time').innerHTML = x.ptime[x.player=='R'?'Y':'R']
                
                if(remaining <= 0) x.winner = (x.player=='R'?x.black:x.white) + ' since ' + (x.player=='R'?x.white:x.black) + 'got time out'
                else setTimeout(clock,TIME) 
            }
        }
        
        function compute(){
            var w = x.player=='R'
            var id = w?x.white:x.black
            var nid = w?x.black:x.white
            var b = board.clone(x.rb)
            start = Date.now()
            var action = x.players[id].compute(b, x.ptime[x.player])
            var end = Date.now()
            var ply = (x.player=='R')?-1:-2
            var flag = board.move(x.rb, action[0], action[1], action[2], ply)
            if(!flag){
                x.winner = nid + ' ...Invalid move taken by ' + id + ' on column ' + action
            }else{
                var winner = board.winner(x.rb)
                if(winner!= ' ') x.winner = winner
                else{
                    var ellapsed = end - start
                    x.ptime[x.player] -= ellapsed
                    Konekti.vc(x.player+'_time').innerHTML = ''+x.ptime[x.player]
                    if(x.ptime[x.player] <= 0){ 
                        x.winner = nid + ' since ' + id + ' got run of time'
                    }else{
                        x.player = w?'Y':'R'
                    }
                }    
            }

            board.print(x.rb)
            start = -1
            if(x.winner=='') setTimeout(compute,TIME)
            else Konekti.vc('log').innerHTML = 'The winner is ' + x.winner
        }

        board.print(x.rb)
        setTimeout(clock, 1000)
        setTimeout(compute, 1000)
    }
}

// Drawing commands
function custom_commands(){
    return [
        { 
            "command":" ", "commands":[
                {
                    "command":"fillStyle",
                    "color":{"red":255, "green":255, "blue":255, "alpha":255}
                },
                {
                    "command":"polygon",
                    "x":[0.2,0.2,0.8,0.8],
                    "y":[0.2,0.8,0.8,0.2]
                }

            ]},
        { 
            "command":"-", 
            "commands":[
                {
                    "command":"strokeStyle",
                    "color":{"red":128, "green":128, "blue":128, "alpha":255}
                },
                {
                    "command":"polyline",
                    "x":[0,0,1,1,0],
                    "y":[0,1,1,0,0]
                }
            ]
        },
        { 
            "command":"u", 
            "commands":[
                {
                    "command":"strokeStyle",
                    "color":{"red":0, "green":0, "blue":255, "alpha":255}
                },
                {
                    "command":"polyline",
                    "x":[0,1],
                    "y":[0,0]
                }
            ]
        },
        { 
            "command":"d", 
            "commands":[
                {
                    "command":"strokeStyle",
                    "color":{"red":0, "green":0, "blue":255, "alpha":255}
                },
                {
                    "command":"polyline",
                    "x":[0,1],
                    "y":[1,1]
                }
            ]
        },
        { 
            "command":"r", 
            "commands":[
                {
                    "command":"strokeStyle",
                    "color":{"red":0, "green":0, "blue":255, "alpha":255}
                },
                {
                    "command":"polyline",
                    "x":[1,1],
                    "y":[0,1]
                }
            ]
        },
        { 
            "command":"l", 
            "commands":[
                {
                    "command":"strokeStyle",
                    "color":{"red":0, "green":0, "blue":255, "alpha":255}
                },
                {
                    "command":"polyline",
                    "x":[0,0],
                    "y":[0,1]
                }
            ]
        },
        {
            "command":"R",
            "commands":[
                {
                    "command":"fillStyle",
                    "color":{"red":255, "green":0, "blue":0, "alpha":255}
                },
                {
                    "command":"polygon",
                    "x":[0.2,0.2,0.8,0.8],
                    "y":[0.2,0.8,0.8,0.2]
                }
            ]
        },  
        {
            "command":"Y",
            "commands":[
                {
                    "command":"fillStyle",
                    "color":{"red":255, "green":255, "blue":0, "alpha":255}
                },
                {
                    "command":"polygon",
                    "x":[0.2,0.2,0.8,0.8],
                    "y":[0.2,0.8,0.8,0.2]
                },
            ]
        }
    ] 
}

