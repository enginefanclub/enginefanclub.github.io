const BOARD = document.getElementById("board")

const TILE_SIZE = 64
const SPRITE_SIZE = 44

let piecesJSON

let bgflip = false

let rows = -1

let rowLookUp = ["A", "B", "C", "D", "E", "F", "G", "H"]

const PieceType = {
    KING: 0,
    PAWN: 1,
    KNIGHT: 2,
    BISHOP: 3,
    ROOK: 4,
    QUEEN: 5
}
const Side = {
    WHITE: 0,
    BLACK: 1
}

let Pieces = {
    WHITE: {},
    BLACK: {},
}

let toMove
let SELECTING = null
let counting = 0

class Piece {
    constructor(type, side, position) {
        counting++
        this.id = counting
        this.type = type
        this.side = side
        this.position = position
        this.element = null
    }
}

function get_sprite(offset) {

    return [SPRITE_SIZE * -offset[0], SPRITE_SIZE * -offset[1]]

}

function add_piece(pieceObject) {

    let getTarget = pieceObject.position

    try {
        let getElement = document.getElementById(`tile-${getTarget[0]}-${getTarget[1]}`)
        let getPiece = piecesJSON[Object.keys(PieceType)[pieceObject.type].toLowerCase()]
        if (!getElement.hasChildNodes()) {

            let piece = document.createElement("div")
            piece.classList.add("piece")
            piece.classList.add(Object.keys(Side)[pieceObject.side])
            piece.style.backgroundImage = `url('./assets/sheet.png')`
            piece.id = `${pieceObject.side}-${pieceObject.type}-${pieceObject.id}`
            piece.onclick = function () {
                select_piece(pieceObject)
            }
            pieceObject.element = piece

            Pieces[Object.keys(Side)[pieceObject.side]][pieceObject.id] = pieceObject

            let getSpritePos = get_sprite(getPiece.pos)
            piece.style.backgroundPosition = `${getSpritePos[0]}px ${getSpritePos[1] + (SPRITE_SIZE * pieceObject.side)}px`

            getElement.appendChild(piece)

        }

    } catch (e) {
        console.error(e)
    }

}

function select_piece(tile, side) {

    let piece

    if (tile.hasChildNodes()) {

        let pieceElm = tile.querySelector(".piece")
        //console.log(pieceElm)

        let split = pieceElm.id.split("-")

        piece = Pieces[Object.keys(Side)[split[0]]][split[2]]

    }

    if (SELECTING) {
        move_piece(tile)
        document.querySelectorAll(".tile").forEach(tileElm => [
            tileElm.classList.remove("canmove")
        ])
    } else {
        let getMoves = get_legal_moves(piece, BOARD)
        if (getMoves && toMove == Side.WHITE) {
            getMoves.forEach(move => {
                let getTile = document.getElementById(`tile-${move[0]}-${move[1]}`)
                getTile.classList.add("canmove")
                SELECTING = piece
            })

        } else {
            //console.log("cant move this piece")
        }
    }

}

function move_piece(tile, origin) {
    //console.log("attempting to move to ", tile)
    if (tile.classList.contains("canmove")) {
        //console.log("can move here")
        if (SELECTING) {
            let getPieceElement = document.getElementById(`${SELECTING.side}-${SELECTING.type}-${SELECTING.id}`)
            let getTilePos = tile.id.split("-")

            if (tile.hasChildNodes()) {
                let getHabitant = tile.querySelector(".piece")
                let getData = getHabitant.id.split("-")

                if (parseInt(getData[0]) != SELECTING.side) {
                    delete Pieces[Object.keys(Side)[getData[0]]][getData[2]]
                    tile.querySelector(".piece").remove()
                }
            }

            tile.appendChild(SELECTING.element)
            SELECTING.position = [parseInt(getTilePos[1]), parseInt(getTilePos[2])]

            document.querySelectorAll(".tile").forEach(tile => [
                tile.classList.remove("canmove")
            ])

            SELECTING = null

            enemy_move();

            //console.log("hi")

        }

    } else {
        SELECTING = null
    }

}

function move_piece_enemy(tile, origin) {
    //console.log("attempting to move to ", tile)
    if (tile.classList.contains("canmove")) {
        //console.log("can move here")
        if (SELECTING) {
            let getPieceElement = document.getElementById(`${SELECTING.side}-${SELECTING.type}-${SELECTING.id}`)
            let getTilePos = tile.id.split("-")

            if (tile.hasChildNodes()) {
                let getHabitant = tile.querySelector(".piece")
                let getData = getHabitant.id.split("-")

                if (parseInt(getData[0]) != SELECTING.side) {
                    delete Pieces[Object.keys(Side)[getData[0]]][getData[2]]
                    tile.querySelector(".piece").remove()
                }
            }

            tile.appendChild(SELECTING.element)
            SELECTING.position = [parseInt(getTilePos[1]), parseInt(getTilePos[2])]

            document.querySelectorAll(".tile").forEach(tile => [
                tile.classList.remove("canmove")
            ])

            SELECTING = null

            //console.log("hi")

        }

    } else {
        SELECTING = null
    }

}

function enemy_move() {

    let attackmoves = []
    let moves = []

    Object.keys(Pieces.BLACK).forEach(key => {

        let piece = Pieces.BLACK[key]

        let get = get_legal_moves(piece)

        get.forEach(legalmove => {

            let getLegalTile = document.getElementById(`tile-${legalmove[0]}-${legalmove[1]}`)

            if (getLegalTile.hasChildNodes()) {
                attackmoves.push({
                    start: piece.position,
                    end: legalmove
                })
            } else {
                moves.push({
                    start: piece.position,
                    end: legalmove
                })
            }
        })

    })

    let getMove
    if (moves.length >= 1) {
        getMove = moves.random()
    }
    if (attackmoves.length>= 1) {
        getMove = attackmoves.random()
    }

    if (getMove) {
        let getStartTile = document.getElementById(`tile-${getMove.start[0]}-${getMove.start[1]}`)
    let getEndTile = document.getElementById(`tile-${getMove.end[0]}-${getMove.end[1]}`)

    select_piece(getStartTile, Side.BLACK)

    move_piece_enemy(getEndTile)

    toMove = Side.WHITE
    }

}

async function init() {

    piecesJSON = await axios.get("./pieces.json")
    piecesJSON = piecesJSON.data

    for (let i = 0; i < 8 * 8; i++) {

        if (!(i % 8 == 0)) bgflip = !bgflip;

        if (i % 8 == 0) rows++

        let tile = document.createElement("div")
        tile.classList.add("tile")
        tile.style.background = "#D8E2A3"
        tile.style.width = `${TILE_SIZE}px`
        tile.style.height = `${TILE_SIZE}px`

        tile.onclick = function () {
            select_piece(tile)
        }

        tile.id = `tile-${rows}-${i % 8}`

        if (bgflip) tile.style.background = "#373F34";

        BOARD.appendChild(tile)

    }

    BOARD.style.width = `${TILE_SIZE * 8}px`
    BOARD.style.height = `${TILE_SIZE * 8}px`

    //setup pieces
    for (let i = 0; i < 8; i++) {
        add_piece(new Piece(PieceType.PAWN, Side.WHITE, [6, i]))
    }
    for (let i = 0; i < 8; i++) {
        add_piece(new Piece(PieceType.PAWN, Side.BLACK, [1, i]))
    }

    add_piece(new Piece(PieceType.ROOK, Side.WHITE, [7, 0]))
    add_piece(new Piece(PieceType.ROOK, Side.WHITE, [7, 7]))

    add_piece(new Piece(PieceType.KNIGHT, Side.WHITE, [7, 1]))
    add_piece(new Piece(PieceType.KNIGHT, Side.WHITE, [7, 6]))

    add_piece(new Piece(PieceType.BISHOP, Side.WHITE, [7, 2]))
    add_piece(new Piece(PieceType.BISHOP, Side.WHITE, [7, 5]))

    add_piece(new Piece(PieceType.KING, Side.WHITE, [7, 3]))
    add_piece(new Piece(PieceType.QUEEN, Side.WHITE, [7, 4]))


    add_piece(new Piece(PieceType.ROOK, Side.BLACK, [0, 0]))
    add_piece(new Piece(PieceType.ROOK, Side.BLACK, [0, 7]))

    add_piece(new Piece(PieceType.KNIGHT, Side.BLACK, [0, 1]))
    add_piece(new Piece(PieceType.KNIGHT, Side.BLACK, [0, 6]))

    add_piece(new Piece(PieceType.BISHOP, Side.BLACK, [0, 2]))
    add_piece(new Piece(PieceType.BISHOP, Side.BLACK, [0, 5]))

    add_piece(new Piece(PieceType.KING, Side.BLACK, [0, 3]))
    add_piece(new Piece(PieceType.QUEEN, Side.BLACK, [0, 4]))

    toMove = Side.WHITE
}

init()

Array.prototype.random = function () {
    return this[Math.floor((Math.random() * this.length))];
}