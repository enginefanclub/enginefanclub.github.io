let apiURL = "https://engine.nefarkitti.dev/efc-backend"
if (["localhost", "127.0.0.1"].includes(window.location.hostname)) {
    apiURL = "http://localhost:3000"
}

const TREE_CONTAINER = document.getElementById("tree-container")
const TREE_WRAP = document.getElementById("tree-wrap")
const TREE = document.getElementById("christmas-tree")
const SAVE_TREE = document.getElementById("save-tree")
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

let getTreeData = []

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

function getLetter() {
    let abc = ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J", "K", "L", "M", "N", "O", "P", "Q", "R", "S", "T", "U", "V", "W", "X", "Y", "Z"]
    return abc.random()
}

function getDecoIndexByIdentifier(identifier) {
    let index = false

    for (let i = 0; i < deco.length; i++) {
        const de = deco[i];
        if (de.identifier == identifier) {
            index = i
            break
        }
    }
    return index
}

function draw_sprite(id, path, identifier = `${Date.now()}${getLetter()}`, loaded = false) {
    const img = new Image();
    img.src = `/assets/site/seasonal/xmas/${path}`;
    img.style.imageRendering = "pixelated"
    let s = {
        id: id,
        identifier: identifier,
        src: img,
        position: new Vector2(0, 0),
        draggable: true,
        path: path,
        hovering: false,
    }
    if (id == "tree") s.draggable = false;
    if (id == "bin") s.draggable = false;

    deco.push(s)

    if (loaded) {
        document.getElementById(`unsaved`).innerHTML = `<i class="fa-solid fa-circle-info"></i> You have unsaved changes!`
    }

    update_used()

    draw()

    return s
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
let bin = draw_sprite('bin', 'deco/bin.png')
bin.position = new Vector2(328, 328)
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
    event.preventDefault()
    event.stopPropagation()
    MOUSEDOWN = true
    select_deco(event)
})

function select_deco() {

    let getMousePosition = getCanvasMousePosition(TREE, event)

    for (let i = deco.length - 1; i >= 0; i--) { // prioritise the one on top
        const decoration = deco[i];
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
            document.getElementById(`unsaved`).innerHTML = `<i class="fa-solid fa-circle-info"></i> You have unsaved changes!`
            return;

        }
    }

}

TREE.addEventListener("touchstart", (event) => {
    MOUSEDOWN = true
    select_deco(event)
})
TREE.addEventListener("mouseup", (event) => {
    end_move()
    MOUSEDOWN = false
    DRAGEVENT = null
})
TREE.addEventListener("touchend", (event) => {
    end_move()
    MOUSEDOWN = false
    DRAGEVENT = null
})

function end_move() {

    if (canvasMousePos.x >= 328 && canvasMousePos.y >= 328) {

        showUIConnection()
        axios({
            url: `${apiURL}/xmas/decoration/del/${DRAGGING.identifier}`,
            method: "POST",
            headers: {
                "authorization": localStorage.getItem("efc-usertoken")
            },
            timeout: 5000
        }).then(res => {
            //console.log(res)

            let find = false
            for (let i = 0; i < deco.length; i++) {
                const de = deco[i];
                if (de.identifier == DRAGGING.identifier) {
                    find = true
                    deco.splice(i, 1)
                    break;
                }
            }
            if (!find) {
                console.error(`Could not find decoration ${DRAGGING.identifier}`)
            }
            DRAGGING = null

            hideUIConnection()
        }).catch(e => {
            DRAGGING = null
            let find = false
            for (let i = 0; i < deco.length; i++) {
                const de = deco[i];
                if (de.identifier == DRAGGING.identifier) {
                    find = true
                    deco.splice(i, 1)
                    break;
                }
            }
            if (!find) {
                console.error(`Could not find decoration ${DRAGGING.identifier}`)
            }
            console.error(e)
            hideUIConnection()
            if (e.response && e.response.data) {
                console.log(e.response.data)
                showModal(`<h2>(${e.status}) ${e.code}</h2> ${e.response.data}`)
            } else if (e.response) {
                console.log(e.response)
                showModal(`<h2>(${e.status}) ${e.code}</h2>  ${e.response}`)
            }
        })

    }

}

SAVE_TREE.onclick = function () {

    showUIConnection()
    axios({
        url: `${apiURL}/xmas/decoration/save`,
        method: "POST",
        headers: {
            "authorization": localStorage.getItem("efc-usertoken")
        },
        data: {
            deco: deco
        },
        timeout: 5000
    }).then(res => {
        hideUIConnection()
        showModal(`Tree saved successfully!`)
        document.getElementById(`unsaved`).innerHTML = ``
    }).catch(e => {
        hideUIConnection()
        if (e.response && e.response.data) {
            console.log(e.response.data)
            showModal(`<h2>(${e.status}) ${e.code}</h2> ${e.response.data}`)
        } else if (e.response) {
            console.log(e.response)
            showModal(`<h2>(${e.status}) ${e.code}</h2>  ${e.response}`)
        }
    })

}

TREE.addEventListener("mousemove", (event) => {
    let pos = getCanvasMousePosition(TREE, event)
    canvasMousePos = new Vector2(pos.x, pos.y)
    //console.log(pos)
})
TREE.addEventListener("touchmove", (event) => {
    event.preventDefault()
    event.stopPropagation()
    let pos = getCanvasMousePosition(TREE, event)
    canvasMousePos = new Vector2(pos.x, pos.y)
    //console.log(pos)
})

/*SUBMIT.onclick = function () {

    let mod

    let submitbtn = document.createElement("button")
    submitbtn.innerText = `Submit Tree`
    submitbtn.onclick = function () {
        if (mod) mod.remove();
        submit_your_tree()
    }

    mod = showModal(`
        <h2>Xmas Tree Submission</h2>
        <p>Are you sure you'd like to submit your tree? <b>You can only do it once</b>, but you don't necessarily have to.</p>
        `, [submitbtn])

}*/

function submit_your_tree() {

    showUIConnection()
    axios({
        url: `${apiURL}/xmas/tree/submit`,
        method: "POST",
        headers: {
            "authorization": localStorage.getItem("efc-usertoken")
        },
        timeout: 5000
    }).then(res => {
        hideUIConnection()
        console.log(res.data)

        let img = document.createElement("img")
        img.src = res.data
        img.style.width = "360px"
        img.style.height = "360px"
        document.body.appendChild(img)

    }).catch(e => {
        hideUIConnection()
        if (e.response && e.response.data) {
            console.log(e.response.data)
            showModal(`<h2>(${e.status}) ${e.code}</h2> ${e.response.data}`)
        } else if (e.response) {
            console.log(e.response)
            showModal(`<h2>(${e.status}) ${e.code}</h2>  ${e.response}`)
        }
    })

}

function update_used() {

    return;

    try {
        let used = document.getElementById("used-grid")

        used.innerHTML = ``

        deco.map(de => {

            if (de.id == "tree") return;
            if (de.id == "bin") return;

            let row = document.createElement("div")
            row.classList.add("used-row")
            row.id = `deco-${de.identifier}`

            let icon = document.createElement("div")
            icon.classList.add("used-icon")
            icon.style.backgroundImage = `url('${de.src.src}')`

            let actions = document.createElement("div")
            actions.classList.add("used-actions")

            let a_delete = document.createElement("button")
            a_delete.innerText = `DELETE`

            a_delete.onclick = function () {

                let i = getDecoIndexByIdentifier(de.identifier)
                let di = getDecoIndexByIdentifier(de.identifier) - 2

                //removal api later

            }

            actions.appendChild(a_delete)


            row.appendChild(icon)
            row.appendChild(actions)

            used.appendChild(row)

        })

    } catch (e) {
        console.log(e)
    }

}

async function setup_dec() {
    document.getElementById("unsaved").innerHTML = ``
    try {

        showUIConnection()
        axios({
            url: `${apiURL}/xmas/decoration`,
            method: "GET",
            headers: {
                "authorization": localStorage.getItem("efc-usertoken")
            },
            timeout: 5000
        }).then(res => {
            hideUIConnection()

            let treeData = res.data
            let treeDecor = JSON.parse(res.data.decorations)

            console.log(treeDecor)

            treeDecor.forEach(decoration => {

                let s = draw_sprite(decoration.decoration, `deco/${decoration.decoration}.png`, decoration.identifier)
                s.position = decoration.position

            })

        }).catch(e => {
            hideUIConnection()
            if (e.response && e.response.data) {
                console.log(e.response.data)
                showModal(`<h2>(${e.status}) ${e.code}</h2> ${e.response.data}`)
            } else if (e.response) {
                console.log(e.response)
                showModal(`<h2>(${e.status}) ${e.code}</h2>  ${e.response}`)
            }
        })

    } catch (e) {
        console.error(e)
    }

    try {
        decor = await axios.get("/assets/jsons/seasonal/christmas_decor.json")
        decor = decor.data

        let usable = document.getElementById("usable-tab")
        //let used = document.getElementById("used-tab")

        let usedgrid = document.createElement("div")
        usedgrid.classList.add("profile-grid")
        //usedgrid.style.maxWidth = `500px`
        usedgrid.id = `used-grid`

        let grid = document.createElement("div")
        grid.classList.add("profile-grid")
        grid.style.maxWidth = `260px`

        usable.appendChild(grid)
        //used.appendChild(usedgrid)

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

                showUIConnection()
                axios({
                    url: `${apiURL}/xmas/decoration/add/${decoration}`,
                    method: "POST",
                    headers: {
                        "authorization": localStorage.getItem("efc-usertoken")
                    },
                    timeout: 5000
                }).then(res => {
                    hideUIConnection()

                    let s = draw_sprite(res.data.decoration, `deco/${res.data.decoration}.png`, res.data.identifier)
                    s.position = res.data.position
                    //document.getElementById(`unsaved`).innerHTML = `<i class="fa-solid fa-circle-info"></i> You have unsaved changes!`

                }).catch(e => {
                    hideUIConnection()
                    if (e.response && e.response.data) {
                        console.log(e.response.data)
                        showModal(`<h2>(${e.status}) ${e.code}</h2> ${e.response.data}`)
                    } else if (e.response) {
                        console.log(e.response)
                        showModal(`<h2>(${e.status}) ${e.code}</h2>  ${e.response}`)
                    }
                })

            }
        })

        update_used()

    } catch (e) {
        console.error(e)
    }

}

setup_dec()