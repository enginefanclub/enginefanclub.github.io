function opposite_side(side) {
    if (side == Side.BLACK) return Side.WHITE
    if (side == Side.WHITE) return Side.BLACK
}

function tile_has_piece(position, side) {

    //return false;

    if (position[0] < 0) return;
    if (position[0] > 7) return;
    if (position[1] < 0) return;
    if (position[1] > 7) return;

    let getTile = document.getElementById(`tile-${position[0]}-${position[1]}`)
    if (getTile.hasChildNodes()) {
        if (side) {
            if (parseInt(getTile.querySelector(".piece").id.split("-")[0]) != side) {
                //console.log("hi")
                return false
            } else {
                return true
            }
        }
        return true
    }

    return false
}

function get_legal_moves(pieceObject) {

    let legal = []

    if (pieceObject.type == PieceType.PAWN) {
        if (pieceObject.side == Side.WHITE) {
            if (pieceObject.position[0] == 6) {
                if (!tile_has_piece([pieceObject.position[0] - 1, pieceObject.position[1]])) {
                    legal.push([pieceObject.position[0] - 1, pieceObject.position[1]])
                    if (!tile_has_piece([pieceObject.position[0] - 2, pieceObject.position[1]])) {
                        legal.push([pieceObject.position[0] - 2, pieceObject.position[1]])
                    }
                }
            } else {
                //console.log("else")
                if (!tile_has_piece([pieceObject.position[0] - 1, pieceObject.position[1]])) {
                    legal.push([pieceObject.position[0] - 1, pieceObject.position[1]])
                }
            }
            if (tile_has_piece([pieceObject.position[0] - 1, pieceObject.position[1] + 1], Side.BLACK)) {
                legal.push([pieceObject.position[0] - 1, pieceObject.position[1] + 1])
            }
            if (tile_has_piece([pieceObject.position[0] - 1, pieceObject.position[1] - 1], Side.BLACK)) {
                legal.push([pieceObject.position[0] - 1, pieceObject.position[1] - 1])
            }
            return legal
        } else if (pieceObject.side == Side.BLACK) {
            if (pieceObject.position[0] == 1) {
                if (!tile_has_piece([pieceObject.position[0] + 1, pieceObject.position[1]])) {
                    legal.push([pieceObject.position[0] + 1, pieceObject.position[1]])
                    if (!tile_has_piece([pieceObject.position[0] + 2, pieceObject.position[1]])) {
                        legal.push([pieceObject.position[0] + 2, pieceObject.position[1]])
                    }
                }
            } else {
                if (!tile_has_piece([pieceObject.position[0] + 1, pieceObject.position[1]])) {
                    legal.push([pieceObject.position[0] + 1, pieceObject.position[1]])
                }
            }
            if (tile_has_piece([pieceObject.position[0] + 1, pieceObject.position[1] + 1], Side.WHITE.toString())) {
                legal.push([pieceObject.position[0] + 1, pieceObject.position[1] + 1])
            }
            if (tile_has_piece([pieceObject.position[0] + 1, pieceObject.position[1] - 1], Side.WHITE.toString())) {
                legal.push([pieceObject.position[0] + 1, pieceObject.position[1] - 1])
            }
            return legal
        }
    }

    if (pieceObject.type == PieceType.ROOK) {
        let dirs = [
            [-1, 0],
            [0, 1],
            [1, 0],
            [0, -1]
        ]
        let dirLimit = [
            0, 0, 0, 0
        ]

        let index = 0
        dirs.map(direction => {
            for (let i = 1; i < 20; i++) {
                if (dirLimit[index] == 1) break;
                let getPosition = [pieceObject.position[0] + (direction[0] * i), pieceObject.position[1] + (direction[1] * i)]
                if (tile_has_piece(getPosition) || getPosition[0] > 7 || getPosition[0] < 0 || getPosition[1] > 7 || getPosition[1] < 0) {
                    if (dirLimit[index] == 0) {
                        dirLimit[index] = 1
                        //console.log(opposite_side(pieceObject.side))
                        if (tile_has_piece(getPosition, opposite_side(pieceObject.side).toString())) {
                            legal.push(getPosition)
                        } else {
                            break
                        }
                    } else {
                        break
                    }
                } else {
                    legal.push(getPosition)
                }

            }
            index++
        })
        return legal

    }

    if (pieceObject.type == PieceType.BISHOP) {
        let dirs = [
            [-1, -1],
            [1, 1],
            [-1, 1],
            [1, -1]
        ]
        let dirLimit = []
        dirs.forEach(dir => {
            dirLimit.push(0)
        })

        let index = 0
        dirs.map(direction => {
            for (let i = 1; i < 20; i++) {
                if (dirLimit[index] == 1) break;
                let getPosition = [pieceObject.position[0] + (direction[0] * i), pieceObject.position[1] + (direction[1] * i)]
                if (tile_has_piece(getPosition) || getPosition[0] > 7 || getPosition[0] < 0 || getPosition[1] > 7 || getPosition[1] < 0) {
                    if (dirLimit[index] == 0) {
                        dirLimit[index] = 1
                        //console.log(opposite_side(pieceObject.side))
                        if (tile_has_piece(getPosition, opposite_side(pieceObject.side).toString())) {
                            legal.push(getPosition)
                        } else {
                            break
                        }
                    } else {
                        break
                    }
                } else {
                    legal.push(getPosition)
                }

            }
            index++
        })
        return legal

    }

    if (pieceObject.type == PieceType.QUEEN) {
        let dirs = [
            [-1, 0],
            [0, 1],
            [1, 0],
            [0, -1],
            [-1, -1],
            [1, 1],
            [-1, 1],
            [1, -1]
        ]
        let dirLimit = []
        dirs.forEach(dir => {
            dirLimit.push(0)
        })

        let index = 0
        dirs.map(direction => {
            for (let i = 1; i < 20; i++) {
                if (dirLimit[index] == 1) break;
                let getPosition = [pieceObject.position[0] + (direction[0] * i), pieceObject.position[1] + (direction[1] * i)]
                if (tile_has_piece(getPosition) || getPosition[0] > 7 || getPosition[0] < 0 || getPosition[1] > 7 || getPosition[1] < 0) {
                    if (dirLimit[index] == 0) {
                        dirLimit[index] = 1
                        //console.log(opposite_side(pieceObject.side))
                        if (tile_has_piece(getPosition, opposite_side(pieceObject.side).toString())) {
                            legal.push(getPosition)
                        } else {
                            break
                        }
                    } else {
                        break
                    }
                } else {
                    legal.push(getPosition)
                }

            }
            index++
        })
        return legal

    }

    if (pieceObject.type == PieceType.KING) { // check for being in check later
        let dirs = [
            [-1, 0],
            [0, 1],
            [1, 0],
            [0, -1],
            [-1, -1],
            [1, 1],
            [-1, 1],
            [1, -1]
        ]
        let dirLimit = []
        dirs.forEach(dir => {
            dirLimit.push(0)
        })

        let index = 0
        dirs.map(direction => {
            for (let i = 1; i < 2; i++) {
                if (dirLimit[index] == 1) break;
                let getPosition = [pieceObject.position[0] + (direction[0] * i), pieceObject.position[1] + (direction[1] * i)]
                if (tile_has_piece(getPosition) || getPosition[0] > 7 || getPosition[0] < 0 || getPosition[1] > 7 || getPosition[1] < 0) {
                    if (dirLimit[index] == 0) {
                        dirLimit[index] = 1
                        //console.log(opposite_side(pieceObject.side))
                        if (tile_has_piece(getPosition, opposite_side(pieceObject.side).toString())) {
                            legal.push(getPosition)
                        } else {
                            break
                        }
                    } else {
                        break
                    }
                } else {
                    legal.push(getPosition)
                }

            }
            index++
        })
        return legal

    }

    if (pieceObject.type == PieceType.KNIGHT) {

        let dirs = [
            [-2,-1],
            [-2,1],
            [2, -1],
            [2, 1],

            [-1, 2],
            [1, 2],
            [-1, -2],
            [1, -2]
        ]
        let dirLimit = []
        dirs.forEach(dir => {
            dirLimit.push(0)
        })

        let index = 0
        dirs.map(direction => {
            for (let i = 1; i < 2; i++) {
                if (dirLimit[index] == 1) break;
                let getPosition = [pieceObject.position[0] + (direction[0] * i), pieceObject.position[1] + (direction[1] * i)]
                //console.log(getPosition)
                if (tile_has_piece(getPosition) || getPosition[0] > 7 || getPosition[0] < 0 || getPosition[1] > 7 || getPosition[1] < 0) {
                    if (dirLimit[index] == 0) {
                        dirLimit[index] = 1
                        //console.log(opposite_side(pieceObject.side))
                        if (tile_has_piece(getPosition, opposite_side(pieceObject.side).toString())) {
                            legal.push(getPosition)
                        } else {
                            break
                        }
                    } else {
                        break
                    }
                } else {
                    legal.push(getPosition)
                }

            }
            index++
        })
        return legal

    }

    return false

}