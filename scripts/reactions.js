let apiURL = "https://engine.nefarkitti.dev/efc-backend"
if (["localhost", "127.0.0.1"].includes(window.location.hostname)) {
    apiURL = "http://localhost:3000"
}

const reactions = document.getElementById("reactions")
let reactionJSON

function getSpritePosition(posx, posy, sizing) {
    return [posx * -sizing, posy * -sizing]
}

let canReact = true

let getArticleID = parseInt(document.getElementById("article-id").getAttribute("data-article-id"))

async function init_reactions() {

    showUIConnection()
    let getArticleReactions = {}
    try {
        getArticleReactions = await axios.get(`${apiURL}/articles/reactions/${getArticleID}`)
    } catch (e) {
        console.log(e)
        console.log("hi")
        return
    }
    hideUIConnection()

    getArticleReactions = getArticleReactions.data
    
    let parseReactionData = {}
    try {
        parseReactionData = JSON.parse(getArticleReactions.reactions)
    } catch (error) {
        console.log(`didnt load parsed reaction data for article`)
    }

    axios.get("/assets/jsons/reactions.json").then(data => {
        reactionJSON = data.data

        let reactionCounts

        Object.keys(reactionJSON).forEach(key => {
            let reaction = reactionJSON[key]

            let button = document.createElement("button")

            let icon = document.createElement("div")
            icon.classList.add("icon")

            let getoffset = getSpritePosition(reaction.pos[0], reaction.pos[1], 32)
            icon.style.backgroundPositionX = `${getoffset[0]}px`

            let count = document.createElement("span")
            count.innerText = `0`
            
            if (key in parseReactionData) {
                count.innerText = parseReactionData[key].length
            }

            button.appendChild(icon)
            button.appendChild(count)

            button.onclick = function () {
                if (!canReact) return;
                canReact = false
                showUIConnection()
                axios({
                    url: `${apiURL}/articles/reactions/${getArticleID}`,
                    method: "POST",
                    headers: {
                        "authorization": localStorage.getItem("efc-usertoken")
                    },
                    data: {
                        reaction: key,
                    },
                    timeout: 5000
                }).then(res=>{
                    hideUIConnection()
                    canReact = true
                    window.location.reload()
                }).catch(err=>{
                    hideUIConnection()
                    console.log(err)
                })

            }

            reactions.appendChild(button)

        });

    })

}

init_reactions()

/*
<button>
                        <div class="icon" style="background-position-x: -32px;"></div>
                        <span></span>
                    </button>
                    <button>
                        <div class="icon" style="background-position-x: -64px;"></div>
                        <span></span>
                    </button>
                    <button>
                        <div class="icon" style="background-position-x: -96px;"></div>
                        <span></span>
                    </button>
                    <button>
                        <div class="icon" style="background-position-x: -128px;"></div>
                        <span></span>
                    </button>
                    <button>
                        <div class="icon" style="background-position-x: -160px;"></div>
                        <span></span>
                    </button>
*/