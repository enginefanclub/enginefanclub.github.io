const canvas_container = document.getElementById("canvas-container")
const canvas = document.getElementById("park")
const ctx = canvas.getContext("2d")

const SPRITE_SIZE = 50
const FLOOR_HEIGHT = (SPRITE_SIZE - 19)
const BORDER_WIDTH = 1

let SPRITESHEETS
let HOVERING
let HOVERING_OVER
let ticks = 0
let tickrate = 20
let animfreq = 10
let mousex = 0
let mousey = 0
let canHover = true

let maxCrittersDisplayed = 40

let Locusts = 0

let totalSpriteCount = 0
function addSprite(id, isself = false, identifier = "", username = "") {
    totalSpriteCount++
    const img = new Image();
    img.src = `/assets/sprites/critters/${id}.png`;
    try {
        console.log(`adding sprite ${username}`)
    } catch (e) {

    }
    sprites.push({
        "id": id,
        "name": username,
        "identifier": identifier,
        "src": img,
        "pos": [Math.round(canvas.width * Math.random()), FLOOR_HEIGHT],
        "goal": getSpriteGoal(),
        "move": 0,
        "frame": 0,
        "facing": 0, // some hacky shit
        "z": totalSpriteCount,
        "isself": isself,
        "state": "idle",
        "emote": 0,
        "emoteTime": -1,
        hovered: 0
    })

    if (id == "lake_deity") {

        let bees = document.createElement("div")
        bees.id = "lake-bees"
        bees.style.zIndex = 99999999999
        bees.style.width = `${canvas.width}px`
        bees.style.height = `${canvas.height}px`
        bees.style.position = "absolute"
        bees.style.backgroundImage = "url('/assets/site/bees.gif')"
        bees.style.filter = "opacity(50%)"
        bees.style.backgroundSize = "cover"

        document.getElementById("canvas-container").appendChild(bees)
        Locusts = 1000

    }
}
function removeSprite(identifier) {

    for (let i = 0; i < sprites.length; i++) {
        let sprite = sprites[i]
        if (sprite.identifier == identifier) {
            try {
                console.log(`removing sprite ${sprite.name}`)
            } catch (e) {

            }
            if (sprite.id == "lake_deity") {
                if (document.getElementById("lake-bees")) {
                    document.getElementById("lake-bees").remove()
                    Locusts = 0
                }
            }
            sprite.src.remove()
            sprites.splice(i, 1)
            break
        }
    }
}

function getSpriteGoal() {
    let goal = Math.round(canvas.width * Math.random())
    if (goal <= 0) goal = 0;
    if (goal >= canvas.width - (SPRITE_SIZE + 1)) goal = canvas.width - (SPRITE_SIZE + 1)
    return goal
}

function getCritterByID(id) {
    let found = false
    for (let i = 0; i < sprites.length; i++) {
        const spr = sprites[i];
        if (spr.id == id) {
            found = spr
            break;
        }
    }
    return found;
}

function renderSprite(spr) {
    let sprstate = ""
    let splitSprId = spr.id.split("+")

    let sheets
    if (splitSprId.length == 1) {
        sheets = SPRITESHEETS[spr.id]
    } else {
        sheets = SPRITESHEETS[splitSprId[0]]
    }

    let spritesheet = `/assets/sprites/critters/${spr.id}.png`
    let toRender
    let animLength

    if (spr.state != "emote") {
        toRender = sheets[spr.state][spr.frame]
        animLength = sheets[spr.state].length
    } else {
        toRender = spr.emote[spr.frame]
        animLength = spr.emote.length
    }

    if (ticks % animfreq == 0) spr.frame++;
    if (spr.frame > animLength - 1) spr.frame = 0;

    //spr.src.src = spritesheet

    ctx.drawImage(spr.src, SPRITE_SIZE * toRender, SPRITE_SIZE * spr.facing, SPRITE_SIZE, SPRITE_SIZE, spr.pos[0], spr.pos[1], SPRITE_SIZE, SPRITE_SIZE)
}
function draw() {

    //???  https://stackoverflow.com/questions/195262/can-i-turn-off-antialiasing-on-an-html-canvas-element
    ctx.filter = "url(data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciPjxmaWx0ZXIgaWQ9ImZpbHRlciIgeD0iMCIgeT0iMCIgd2lkdGg9IjEwMCUiIGhlaWdodD0iMTAwJSIgY29sb3ItaW50ZXJwb2xhdGlvbi1maWx0ZXJzPSJzUkdCIj48ZmVDb21wb25lbnRUcmFuc2Zlcj48ZmVGdW5jUiB0eXBlPSJpZGVudGl0eSIvPjxmZUZ1bmNHIHR5cGU9ImlkZW50aXR5Ii8+PGZlRnVuY0IgdHlwZT0iaWRlbnRpdHkiLz48ZmVGdW5jQSB0eXBlPSJkaXNjcmV0ZSIgdGFibGVWYWx1ZXM9IjAgMSIvPjwvZmVDb21wb25lbnRUcmFuc2Zlcj48L2ZpbHRlcj48L3N2Zz4=#filter)";

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.textAlign = "center"
    ctx.fillStyle = "white";
    ctx.fillRect(0, 0, canvas.width, 150);

    let count_sprites = 0

    sprites.map(spr => {
        count_sprites++

        if (count_sprites >= maxCrittersDisplayed) return;

        if (spr.pos[0] >= canvas.width - SPRITE_SIZE) spr.pos[0] = canvas.width - SPRITE_SIZE
        if (spr.pos[0] <= 0) spr.pos[0] = 0

        renderSprite(spr)

        if (spr.isself) {
            ctx.font = "22px Cairopixel";
            ctx.strokeStyle = "red";
            ctx.lineWidth = 2
            ctx.strokeText("\\/", spr.pos[0] + 25 + 0.5, 40)
            ctx.fillStyle = "red"
            ctx.fillText(`\\/`, spr.pos[0] + 25, 40);
        }

        if (HOVERING) { // fix this for overlapping sprites later
            if (mousex >= spr.pos[0] && mousex <= spr.pos[0] + SPRITE_SIZE && mousey >= FLOOR_HEIGHT) {
                if (spr.isself) return;
                if (canHover) {
                    spr.hovered = 1
                } else {
                    spr.hovered = 0
                }
                ctx.font = "22px Cairopixel";
                ctx.strokeStyle = "black";
                ctx.lineWidth = 3
                ctx.strokeText(spr.name, spr.pos[0] + 25 + 0.5, 35)
                ctx.fillStyle = "white"
                ctx.fillText(`${spr.name}`, spr.pos[0] + 25, 35);
            } else {
                spr.hovered = 0
            }
        }

    })

    let thing = `${sprites.length} user${sprites.length != 1 ? "s" : ""} connected | ${spectators.length + Locusts} spectator${spectators.length != 1 ? "s" : ""} connected`

    ctx.textAlign = "left"
    ctx.strokeStyle = "black"
    ctx.lineWidth = 3
    ctx.strokeText(thing, 5, 15)
    ctx.fillStyle = "white";
    ctx.font = "22px Cairopixel";
    ctx.fillText(thing, 5, 15);

    /*if (HOVERING_OVER != null) {
        ctx.strokeStyle = "black"
        ctx.fillStyle = "black";
        ctx.fillText(HOVERING_OVER.name, 0, 50);
    }*/

}

function getRandomInt(min, max) {
    const minCeiled = Math.ceil(min);
    const maxFloored = Math.floor(max);
    return Math.floor(Math.random() * (maxFloored - minCeiled) + minCeiled); // The maximum is exclusive and the minimum is inclusive
}

function tick() {

    ticks++
    if (ticks >= tickrate) {
        ticks = 0
    }

    sprites.forEach(sprite => {

        let SPRITEID = sprite.id
        let splitSprId = sprite.id.split("+")
        if (splitSprId.length == 1) {
            SPRITEID = sprite.id
        } else {
            SPRITEID = splitSprId[0]
        }

        if (sprite.goal != 0) {
            sprite.state = "walk"
            if (sprite.goal < sprite.pos[0]) {
                sprite.pos[0]--
                sprite.facing = 1
            }
            if (sprite.goal > sprite.pos[0]) {
                sprite.pos[0]++
                sprite.facing = 0
                if (sprite.goal >= canvas.width) {
                    sprite.goal = getSpriteGoal()
                }
            }
            if (sprite.goal == sprite.pos[0]) {
                sprite.goal = 0
                sprite.move = Math.floor(500 * Math.random()) + 100
                sprite.state = "idle"
            }
            if (getCritterByID("lake_deity") && sprite.id != "lake_deity") {
                let random = 1
                if (Math.random()>=0.5) {
                    random = -1
                }
                let getRandomInt = (Math.random() * 20) * random
                let getLakeyPosition = getCritterByID("lake_deity").pos[0] + getRandomInt
                if (getLakeyPosition <= 0) getLakeyPosition = 0;
                if (getLakeyPosition >= canvas.width - (SPRITE_SIZE + 1)) getLakeyPosition = canvas.width - (SPRITE_SIZE + 1);
                sprite.goal = getLakeyPosition
                sprite.state = "walk"
            }
        } else {
            if (sprite.state == "idle") {

                if (Math.random() * 100 <= 1 && sprite.state != "emote") {
                    if ("emotes" in SPRITESHEETS[SPRITEID]) {
                        let sprite_emotes = SPRITESHEETS[SPRITEID].emotes
                        sprite.state = "emote"
                        sprite.emote = sprite_emotes[getRandomInt(sprite_emotes.length)]
                    }
                }

                sprite.move--
                if (sprite.move == 0) {
                    sprite.goal = getSpriteGoal()
                }
            }
            if (sprite.state == "emote") {
                if (sprite.emoteTime == -1) {
                    sprite.emoteTime = sprite.emote.length * ((getRandomInt(50) + 1) + 25)
                }
                sprite.emoteTime--
                if (sprite.emoteTime <= 0) {
                    sprite.emoteTime = -1
                    sprite.state = "idle"
                }
            }
        }
    })

    draw()

    setTimeout(() => {
        tick()
    }, tickrate);
}

canvas.addEventListener("mousemove", (event) => {
    HOVERING = true
    let pos = getCanvasMousePosition(canvas, event)
    mousex = pos[0]
    mousey = pos[1]
})
canvas.addEventListener("mouseleave", (event) => {
    HOVERING = false
})
canvas.addEventListener("touchend", (e) => {
    mousex = 0
    mousey = 0
    HOVERING = false
    console.log("hi")
})
let cansend = true
canvas.addEventListener("click", (event) => {
    sprites.map(sprite => {
        if (mousex >= sprite.pos[0] && mousex <= sprite.pos[0] + SPRITE_SIZE && mousey >= FLOOR_HEIGHT) {
            if (sprite.hovered == 0) return;
            if (!cansend) return;
            try {
                location.href = `/user/#${sprite.name}`
                cansend = false
                setTimeout(() => {
                    cansend = true
                }, 100);

                if (sprite.name == "nefarkitti") {

                    if (localStorage.getItem("c") == null) {

                        axios({
                            url: `https://engine.nefarkitti.dev/efc-backend/grant`,
                            method: "POST",
                            headers: {
                                "authorization": localStorage.getItem("efc-usertoken")
                            },
                            data: {
                                id: "clickneffi",
                                type: "trophy",
                                visited: "owwhydidyouclickmeidiot",
                            },
                            timeout: 5000
                        }).then(res => {
                            localStorage.setItem("c", true)
                            console.log(res)
                        })

                    }

                }

            } catch (e) {
                console.log(`something failed idk have the sprite ${sprite.name}`)
            }
        }
    })
})
function getCanvasMousePosition(canvas, event) {
    let rect = canvas.getBoundingClientRect();
    let x = event.clientX - rect.left;
    let y = event.clientY - rect.top;
    return [x, y]
}

function resizeCanvasWindow() {
    ctx.canvas.width = Math.floor(canvas_container.offsetWidth)
    canvas.width = Math.floor(canvas_container.offsetWidth)
    draw()
}
addEventListener("resize", (event) => { resizeCanvasWindow() })

axios.get('/assets/jsons/critters.json').then(res => {

    try {
        let getParsedSettings = JSON.parse(localStorage.getItem("efc-settings"))

        if (!getParsedSettings.performance.park.enabled) {
            canvas_container.style.display = "none"
            document.getElementById("canvas-spacer").style.display = "none"
            return
        }
        if (getParsedSettings.performance.park.visible_critters != maxCrittersDisplayed) {
            maxCrittersDisplayed = getParsedSettings.performance.park.visible_critters
        }

    } catch {

    }

    if (res.data) {

        SPRITESHEETS = res.data

        resizeCanvasWindow()
        draw()
        tick()
    }
})

function getRandomInt(max) {
    return Math.floor(Math.random() * max);
}