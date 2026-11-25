let apiURL = "https://engine.nefarkitti.dev/efc-backend"
if (["localhost", "127.0.0.1"].includes(window.location.hostname)) {
    apiURL = "http://localhost:3000"
}

const TREE_CONTAINER = document.getElementById("tree-container")
const TREE_WRAP = document.getElementById("tree-wrap")
const TREE = document.getElementById("christmas-tree")
const ctx = TREE.getContext("2d")

const TREE_WINDOW = document.getElementById("tree-window")
const TOGGLE_BTN = document.getElementById("toggle-window")

const SUBMIT = document.getElementById("submit")

const TAB_BTNS = document.querySelectorAll(".tabbtn")
let registeredTabs = []

TAB_BTNS.forEach(tabbtn => {
    registeredTabs.push(tabbtn.getAttribute("data-target-tab"))
    tabbtn.onclick = function () {
        registeredTabs.forEach(tab => {
            document.getElementById(tab).style.display = "none"
            document.getElementById(`${tab}-btn`).classList.remove("sel")
        })
        let target = tabbtn.getAttribute("data-target-tab")
        document.getElementById(target).style.display = ""
        document.getElementById(`${target}-btn`).classList.add("sel")
    }
})

let MOUSEDOWN = false

TREE.height = 500

let posting = false

let deco = []

let decor

class Vector2 {
    constructor(x, y) {
        this.x = x
        this.y = y
    }
}

let canvasMousePos = new Vector2(0, 0)

function draw_sprite(id, path) {
    const img = new Image();
    img.src = `/assets/site/seasonal/xmas/${path}`;
    img.style.imageRendering = "pixelated"
    let s = {
        id: id,
        src: img,
        position: new Vector2(0, 0),
        draggable: true,
    }
    if (id == "tree") s.draggable = false;

    deco.push(s)

    draw()

    return
}

function draw() {

    ctx.clearRect(0, 0, TREE.width, TREE.height);
    //cleanup

    ctx.fillStyle = "white"

    //ctx.fillRect(0, 0, TREE.width, TREE.height);

    deco.map(sprite => {
        ctx.drawImage(sprite.src, sprite.position.x, sprite.position.y)
    })

}

function resize_canvas() {

    draw()

    if (posting) return;

    TREE.width = 360
    TREE.height = 360

}

draw_sprite('tree', 'tree.webp')
//draw_sprite('redbaub', 'deco/red_bauble.png')

resize_canvas()

addEventListener("resize", (event) => { resize_canvas() })

let DRAGGING = null
let DRAGEVENT = null

function tick() {

    if (MOUSEDOWN) {
        if (DRAGGING != null) {
            DRAGGING.position = new Vector2(
                Math.round(canvasMousePos.x - DRAGGING.src.width / 2),
                Math.round(canvasMousePos.y - DRAGGING.src.height / 2)
            )

        }
    }

    draw()
    let e = setTimeout(() => {
        clearTimeout(e)
        return tick()
    }, 10);
}

tick()

let w = false
function toggle_window() {
    if (w == false) {
        w = true
        TREE_WINDOW.style.display = ""
        TOGGLE_BTN.innerHTML = `<i class="fa-solid fa-xmark"></i>`
    } else {
        w = false
        TREE_WINDOW.style.display = "none"
        TOGGLE_BTN.innerHTML = `<i class="fa-solid fa-pen"></i>`
    }

}

function getCanvasMousePosition(canvas, event) {
    var rect = canvas.getBoundingClientRect(), // abs. size of element
        scaleX = canvas.width / rect.width,    // relationship bitmap vs. element for x
        scaleY = canvas.height / rect.height;  // relationship bitmap vs. element for y

    if (event.type.startsWith("touch")) {
        return {
            x: (event.touches[0].clientX - rect.left) * scaleX,   // scale mouse coordinates after they have
            y: (event.touches[0].clientY - rect.top) * scaleY     // been adjusted to be relative to element
        }
    } else {
        return {
            x: (event.clientX - rect.left) * scaleX,   // scale mouse coordinates after they have
            y: (event.clientY - rect.top) * scaleY     // been adjusted to be relative to element
        }
    }
}

TREE.addEventListener("mousedown", (event) => {
    MOUSEDOWN = true
    select_deco(event)
})

function select_deco() {

    let getMousePosition = getCanvasMousePosition(TREE, event)
    deco.map(decoration => {
        let getImg = decoration.src
        if (getMousePosition.x >= decoration.position.x &&
            getMousePosition.x <= decoration.position.x + getImg.width &&
            getMousePosition.y >= decoration.position.y &&
            getMousePosition.y <= decoration.position.y + getImg.height &&
            decoration.draggable &&
            DRAGGING == null &&
            DRAGEVENT == null
        ) {
            DRAGGING = decoration
            DRAGEVENT = event

            return;

        }
    })

}

TREE.addEventListener("touchstart", (event) => {
    MOUSEDOWN = true
    select_deco(event)
})
TREE.addEventListener("mouseup", (event) => {
    MOUSEDOWN = false
    DRAGGING = null
    DRAGEVENT = null
})
TREE.addEventListener("touchend", (event) => {
    MOUSEDOWN = false
    DRAGGING = null
    DRAGEVENT = null
})

TREE.addEventListener("mousemove", (event) => {
    let pos = getCanvasMousePosition(TREE, event)
    canvasMousePos = new Vector2(pos.x, pos.y)
    //console.log(pos)
})
TREE.addEventListener("touchmove", (event) => {
    let pos = getCanvasMousePosition(TREE, event)
    canvasMousePos = new Vector2(pos.x, pos.y)
    //console.log(pos)
})

SUBMIT.onclick = function () {

    posting = true
    TREE.width = 360
    TREE.height = 360

    draw()

    setTimeout(() => {
        const DATA_URL = TREE.toDataURL()

        axios({
            url: `${apiURL}/xmas/getimage`,
            method: "POST",
            headers: {
                "authorization": localStorage.getItem("efc-usertoken")
            },
            data: {
                data: DATA_URL
            },
            timeout: 5000
        }).then(res => {
            posting = false
            resize_canvas()
            alert("doned!")
        }).catch(e => {
            console.error(e);
            posting = false
            resize_canvas()
            alert("doned!")
            if (e.response && e.response.data) {
                alert(e.response.data);
            } else if (e.response) {
                alert(e.response);
            }
        })
    }, 100);

}

async function setup_dec() {

    try {
        decor = await axios.get("/assets/jsons/seasonal/christmas_decor.json")
        decor = decor.data

        let usable = document.getElementById("usable-tab")
        let grid = document.createElement("div")
        grid.classList.add("profile-grid")
        grid.style.maxWidth = `260px`

        usable.appendChild(grid)

        Object.keys(decor).map(key => {
            let decoration = decor[key]

            let url = `/assets/site/seasonal/xmas/deco/${decoration}.png`

            let item = document.createElement("button")
            item.classList.add("icon")
            item.style.background = `url('${url}')`
            item.style.backgroundSize = `100%`
            item.style.backgroundColor = "white"
            item.title = decoration
            grid.appendChild(item)

            item.onclick = function () {

                draw_sprite(decoration, `deco/${decoration}.png`)
                toggle_window()

            }
        })

    } catch (e) {
        console.error(e)
    }

}

setup_dec()