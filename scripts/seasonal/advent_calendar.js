let apiURL = "https://engine.nefarkitti.dev/efc-backend"
if (["localhost", "127.0.0.1"].includes(window.location.hostname)) {
    apiURL = "http://localhost:3000"
}

let calendar

/*const CALENDAR = document.getElementById("calendar")

const MAGASINE = document.getElementById("magasine")

function iwant(index) {

    console.log(calendar[index])

    let useBTN = document.createElement("button")
    useBTN.innerText = `Use`

    let usemodal = showModal(`
        <div class="space-between" style="gap:5px;">
        <img src="/assets/items/${id}.png">
        <div style="display:flex;flex-direction:column;">
        <h3>${getItem.name}</h3>
        <p id="item-modal-desc-${useditem}">${getItem.desc}</p>
        </div>
        </div>
        `, [useBTN])



}*/

async function init(params) {
    document.querySelectorAll("#reward").forEach(date => {
        date.innerHTML = ``
    })

    const iconsResponse = await axios.get("/assets/jsons/profile/icons.json?v=2")
    const crittersResponse = await axios.get("/assets/jsons/critters.json?v=2")
    const bannersResponse = await axios.get("/assets/jsons/profile/banners.json")

    calendar = await axios.get("/assets/jsons/seasonal/advent_calendar.json")
    calendar = calendar.data

    let i = 0
    document.querySelectorAll("#reward").forEach(date => {
        let getReward = calendar[i]

        date.innerHTML = `<div class="reward" style="background-image: url('/assets/site/question_mark.png');"></div>`
        date.classList.add(`advent-reward-${i}`)
        i++
    })

    let presentt = document.getElementById("xmas-present")
    let getDate = new Date

    localStorage.setItem("efc-advent", getDate.getUTCDate())

    if (presentt) {
        presentt.remove()
    }

    /*MAGASINE.innerHTML = ``

    let index = 0
    calendar.forEach(item => {
        let gifting = item[0]

        MAGASINE.innerHTML += `
        
                    <div class="magasine-item">
                        <div class="item-icon">
                            <div class="actual-item-icon" id="icon-${index}"></div>
                        </div>
                        <div class="item-info">
                            <h3 id="title-${index}"></h3>
                            <button onclick="iwant(${index})">Wish</button>
                        </div>
                    </div>
        `

        let iconBGImg = ""
        let itemTitle = ""

        switch (gifting.type) {
            case "icon":
                iconBGImg = `/assets/profile/icons/christmas/${gifting.id}.png`
                itemTitle = iconsResponse.data[gifting.id].name
                break;
            case "critter":
                iconBGImg = `/assets/sprites/critters/${gifting.id}.png`
                itemTitle = crittersResponse.data[gifting.id].name
                break;
            case "banner":
                iconBGImg = `/assets/profile/banners/christmas/${gifting.id}.png`
                itemTitle = bannersResponse.data[gifting.id].name
                break;
            default:
                break;
        }

        document.getElementById(`icon-${index}`).style.backgroundImage = `url('${iconBGImg}')`
        document.getElementById(`title-${index}`).innerText = itemTitle

        index++

    })*/

    showUIConnection()
    axios.get(`${apiURL}/servertime`).then(res => {
        let getServerTime = res.data

        document.getElementById(`timeinfo`).innerText = `This uses UNIX time instead of being local. Currently it is ${moment(getServerTime).format('MMMM Do YYYY, h:mm:ss a')}`
        hideUIConnection()

        showUIConnection()
        axios({
            url: `${apiURL}/xmas/calendar`,
            method: "GET",
            headers: {
                "authorization": localStorage.getItem("efc-usertoken")
            },
            timeout: 5000
        }).then(res => {

            let data = res.data

            console.log(data)

            document.getElementById("bauble-count").innerText = data.currentBaubles

            let i = 0
            calendar.map(item => {
                if (data.inventory.icon.includes(item[0].id) ||
                    data.inventory.critter.includes(item[0].id) ||
                    data.inventory.banner.includes(item[0].id)) {

                    let getElement = document.querySelector(`.advent-reward-${i}`)

                    getElement.innerHTML = ``

                    switch (item[0].type) {
                        case "icon":
                            getElement.innerHTML += `
                            <div class="reward" style="background-image:url('/assets/profile/icons/christmas/${item[0].id}.png');"></div>
                            <div class="baubles">
                            <img src="/assets/site/seasonal/xmas/deco/red_decorated_bauble.png" alt="">
                            <span>+${item[1]}</span>
                            </div>
                            `
                            break;
                        case "critter":
                            getElement.innerHTML += `
                            <div class="reward critter" style="background-image:url('/assets/sprites/critters/${item[0].id}.png');"></div>
                            <div class="baubles">
                            <img src="/assets/site/seasonal/xmas/deco/red_decorated_bauble.png" alt="">
                            <span>+${item[1]}</span>
                            </div>
                            `
                            break;
                        case "banner":
                            getElement.innerHTML += `
                            <div class="reward" style="background-image:url('/assets/profile/banners/christmas/${item[0].id}.png');background-size:cover;"></div>
                            <div class="baubles">
                            <img src="/assets/site/seasonal/xmas/deco/red_decorated_bauble.png" alt="">
                            <span>+${item[1]}</span>
                            </div>
                            `
                            break;
                        default:
                            break;
                    }

                }
                i++
            })

            if (data.obtained.length >= 1) {

                for (let j = 0; j < data.obtained.length; j++) {
                    const element = data.obtained[j];

                    let overlay = document.createElement("div")
                    overlay.classList.add("reward-overlay")
                    let rewardContent = document.createElement("div")
                    rewardContent.classList.add("reward-content")

                    switch (element[0].type) {
                        case "icon":
                            rewardContent.innerHTML += `
                                <div class="reward-preview" id="reward-preview"
                                style="background-image: url('/assets/profile/icons/christmas/${element[0].id}.png')"></div>
                            `
                            break;
                        case "critter":
                            rewardContent.innerHTML += `
                                <div class="reward-preview" id="reward-preview"
                                style="background-image: url('/assets/sprites/critters/${element[0].id}.png')"></div>
                            `
                            break;
                        case "banner":
                            rewardContent.innerHTML += `
                                <div class="reward-preview" id="reward-preview"
                                style="background-image: url('/assets/profile/banners/christmas/${element[0].id}.png');background-size:cover;background-position:center;"></div>
                            `
                            break;
                        default:
                            break;
                    }

                    overlay.appendChild(rewardContent)
                    document.body.appendChild(overlay)

                    setTimeout(() => {
                        overlay.remove()
                    }, 1500);

                }

            }

            hideUIConnection()
        }).catch(e => {
            hideUIConnection()
            console.error(e)
        })


    })
}
init()