let apiURL = "https://engine.nefarkitti.dev/efc-backend"
if (["localhost", "127.0.0.1"].includes(window.location.hostname)) {
    apiURL = "http://localhost:3000"
}
let itemJSON
let critterJSON

let userData = null;
// {"user_id":2,"username":"Firee","joined":1792454072443,"lastOnline":1792454072443,"icon":"user","badges":"[]","badgeColor":"#000000","trophies":"[]","critters":"['cat']","critter_selected":"cat"}

function getel(id) {
    return document.getElementById(id)
}
function getqueryall(id) {
    return document.querySelectorAll(id);
}

function sethide(id, hide) {
    getel(id).hidden = hide
}

function getSpritePosition(posx, posy, sizing) {
    return [posx * -sizing, posy * -sizing]
}

function load_status(str) {

    document.getElementById("load-status").innerText = str

}

async function init() {
    if (localStorage.getItem("efc-usertoken") != null || window.location.hash.length > 1) {

        load_status("loading icons.json")
        const iconsResponse = await axios.get("/assets/jsons/profile/icons.json?v=2")
        load_status("loading badges.json")
        const badgesResponse = await axios.get("/assets/jsons/profile/badges.json?v=2")
        load_status("loading critters.json")
        const crittersResponse = await axios.get("/assets/jsons/critters.json?v=2")
        load_status("loading trophies.json")
        const trophiesResponse = await axios.get("/assets/jsons/profile/trophies.json?v=9")
        load_status("loading banners.json")
        const bannersResponse = await axios.get("/assets/jsons/profile/banners.json")
        load_status("loading items.json")
        const itemsResponse = await axios.get("/assets/jsons/items.json")

        const userName = window.location.hash.replace("#", "");

        itemJSON = itemsResponse.data

        let organisedIcons = {}
        let organisedCritters = {}
        let organisedBanners = {}

        Object.keys(iconsResponse.data).forEach(iconkey => {
            let icon = iconsResponse.data[iconkey]
            if (!(icon.category in organisedIcons)) {
                icon.id = iconkey
                organisedIcons[icon.category] = [icon]
            } else {
                icon.id = iconkey
                organisedIcons[icon.category].push(icon)
            }
        })
        console.log(`sorted icons:`, organisedIcons)

        Object.keys(crittersResponse.data).forEach(critterkey => {
            let critter = crittersResponse.data[critterkey]
            if (!(critter.category in organisedCritters)) {
                critter.id = critterkey
                organisedCritters[critter.category] = [critter]
            } else {
                critter.id = critterkey
                organisedCritters[critter.category].push(critter)
            }
        })
        console.log(`sorted critters:`, organisedCritters)

        Object.keys(bannersResponse.data).forEach(bannerkey => {
            let banner = bannersResponse.data[bannerkey]
            if (!(banner.category in organisedBanners)) {
                banner.id = bannerkey
                organisedBanners[banner.category] = [banner]
            } else {
                banner.id = bannerkey
                organisedBanners[banner.category].push(banner)
            }
        })
        console.log(`sorted banners:`, organisedBanners)

        let checkingOtherUser = false;
        if (userName.length > 0 && userName != "login" && userName != "register") {
            checkingOtherUser = true;
        }

        if (!checkingOtherUser) {
            setTimeout(() => {
                getel('forcerelog').style.display = ""
            }, 5500);
        }

        load_status("getting user")
        showUIConnection()
        axios({
            url: (checkingOtherUser) ? `${apiURL}/users/${userName}` : `${apiURL}/myself`,
            method: "GET",
            headers: {
                "authorization": localStorage.getItem("efc-usertoken")
            },
            timeout: 5000
        }).then(res => {
            userData = res.data;
            console.log(userData)
            try {
                if (!checkingOtherUser) {
                    userData.critters = JSON.parse(userData.critters)
                    userData.trophies = JSON.parse(userData.trophies)
                    userData.exclusive_icons = JSON.parse(userData.exclusive_icons);
                    userData.items = JSON.parse(userData.items)
                }
                userData.badges = JSON.parse(userData.badges)
            } catch (e) {
                console.error(e);
                userData.critters = [];
                userData.badges = [];
                userData.trophies = [];
                userData.exclusive_icons = [];
                userData.items = JSON.parse(userData.items)
            }

            if ([14].includes(userData.user_id)) {
                let bees = document.createElement("div")
                bees.style.zIndex = 99999999999
                bees.style.position = "fixed"
                bees.style.width = "100vw"
                bees.style.height = "100dvh"
                bees.style.backgroundImage = "url('/assets/site/bees.gif')"
                bees.style.backgroundSize = "cover"
                bees.style.pointerEvents = "none"
                bees.style.userSelect = "none"
                bees.style.filter = "opacity(50%)"

                document.body.prepend(bees)

                playSoundEffect("/assets/sounds/buzz.mp3", 0, true)
                playSoundEffect("/assets/sounds/egypt.mp3", 0, true)
            }

            load_status("")
            if (checkingOtherUser) {
                getel('setting-divider').hidden = true
                getel("profile-settings").hidden = true;
                renderSpriteThing(userData.critter_selected)
            }
            hideUIConnection()

            let accountValue = 0

            function numberWithCommas(x) {
                return x.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
            }

            if (!checkingOtherUser) {
                let accountAge = Date.now() - userData.joined
                accountValue += Math.round(accountAge / 1000000)
                accountValue += (20 - userData.username.length) * 1000
                accountValue += userData.buttonnum * 1000
                accountValue += userData.badges.length * 1000
                accountValue += userData.banners.length * 1000
                accountValue += userData.exclusive_icons.length * 1000
                accountValue += userData.critters.length * 1000
                accountValue += userData.trophies.length * 1000
                accountValue += userData.candies * 1000
                accountValue -= (userData.user_id-1) * 1000
            }

            document.title = userData.username + " - Engine Fan Club"
            getel("username").innerText = userData.username;
            getel("joined").innerText = moment(userData.joined).format("DD/MM/YYYY");
            getel("lastOnline").innerText = moment(userData.lastOnline).fromNow();
            getel('profile-banner').style.backgroundColor = userData.badgeColor;
            getel("currency-container").innerHTML += `<div id="user-balance"> $CUR_BAL ${numberWithCommas(accountValue)}</div>`
            getel("currency-container").innerHTML += `<div id="user-candies"> $CUR_CANDIES ${numberWithCommas(userData.candies)}</div>`
            getel("currency-container").innerHTML += `<div id="user-baubles"> $CUR_BAUBLES ${numberWithCommas(userData.baubles)}</div>`
            keywordConvert(getel("user-balance"), 5)
            keywordConvert(getel("user-candies"), 5)
            keywordConvert(getel("user-baubles"), 5)

            if (!checkingOtherUser && true == false) {
                getel("currency-container").innerHTML += `<button id="exchange-currency"><i class="fa-solid fa-money-bill-transfer"></i></button>`

                getel("exchange-currency").onclick = function () {

                    let transferModal = showModal(`
                        <h1>Transfer Currency</h1>
                        `)

                }
            }

            //TROPHY SETUP
            let trophiesJSON = trophiesResponse.data
            let hasTrophies = 0
            if (!checkingOtherUser) {
                getel('trophy-container').style.display = ""
                getel('egg-container').style.display = ""
                Object.keys(trophiesJSON).forEach(trophy => {
                    let getTrophy = trophiesJSON[trophy]
                    let getTrophyPos = getSpritePosition(getTrophy.pos[0], getTrophy.pos[1], 32)
                    let trophyDiv = document.createElement("div")
                    trophyDiv.classList.add("trophy")
                    trophyDiv.style.backgroundPosition = `${getTrophyPos[0]}px ${getTrophyPos[1]}px`
                    if (!userData.trophies.includes(trophy)) trophyDiv.style.filter = "contrast(50%)";
                    if (userData.trophies.includes(trophy)) hasTrophies++;
                    trophyDiv.setAttribute("data-after", getTrophy.name)
                    trophyDiv.setAttribute("data-before", getTrophy.hint)

                    if (getTrophy.egg) {
                        getel('egg-grid').appendChild(trophyDiv)
                    } else {
                        getel('trophy-grid').appendChild(trophyDiv)
                    }
                })
            } else {
                if (userData.trophies.length >= 1) {
                    getel('trophy-container').style.display = ""
                    getel('egg-container').style.display = ""
                    Object.keys(trophiesJSON).forEach(trophy => {
                        if (userData.trophies.includes(trophy)) {
                            hasTrophies++
                            let getTrophy = trophiesJSON[trophy]
                            let getTrophyPos = getSpritePosition(getTrophy.pos[0], getTrophy.pos[1], 32)
                            let trophyDiv = document.createElement("div")
                            trophyDiv.classList.add("trophy")
                            trophyDiv.style.backgroundPosition = `${getTrophyPos[0]}px ${getTrophyPos[1]}px`
                            trophyDiv.setAttribute("data-after", getTrophy.name)
                            trophyDiv.setAttribute("data-before", getTrophy.hint)
                            if (getTrophy.egg) {
                                getel('egg-grid').appendChild(trophyDiv)
                            } else {
                                getel('trophy-grid').appendChild(trophyDiv)
                            }
                        }
                    })
                }
            }
            if ("buttonnum" in userData) {
                let spad = document.createElement("span")
                spad.innerText = `button number: ${userData.buttonnum}`
                getel("trophy-container").prepend(spad)
            }
            //getel('trophy-count').innerText = `trophies (${hasTrophies}/${Object.keys(trophiesJSON).length})`
            //TROPHY SETUP

            //BADGES SETUP
            if (userData.badges.length >= 1) {
                let badgeList = document.createElement("div")
                badgeList.classList.add("badges")
                Object.keys(badgesResponse.data).map(badge => {
                    if (!userData.badges.includes(badge)) return;
                    let badgeData = badgesResponse.data[badge]
                    let badgeEl = document.createElement("div")
                    badgeEl.classList.add("badge")
                    let getBadgePos = getSpritePosition(badgeData.pos[0], badgeData.pos[1], 32)
                    badgeEl.style.backgroundPosition = `${getBadgePos[0]}px ${getBadgePos[1]}px`
                    badgeEl.title = badgeData.name
                    badgeList.appendChild(badgeEl)
                })
                getel("username").appendChild(badgeList)
            }
            //BADGES SETUP

            //ICON SETUP
            const dataIcon = iconsResponse.data[userData.icon];
            const dataBanner = bannersResponse.data[userData.banner_selected]
            if (dataIcon) {
                getel('profile-icon').style.backgroundImage = `url('/assets/profile/icons/${dataIcon.category}/${userData.icon}.png')`
            }
            if (dataBanner) {
                getel("profile-banner").style.backgroundImage = `url('/assets/profile/banners/${dataBanner.category}/${userData.banner_selected}.png')`
            }
            //ICON SETUP

            if (checkingOtherUser) {
                sethide("window-profile", false)
                sethide("window-load", true)
                sethide("window-account-settings", true)
                return console.log("doesnt need any more")
            }

            let registeredTabs = []
            const TAB_BTNS = document.querySelectorAll(".tabbtn")
            TAB_BTNS.forEach(btn => {
                registeredTabs.push(btn.getAttribute('data-target-tab'))
            })

            TAB_BTNS.forEach(btn => {
                btn.onclick = function () {
                    registeredTabs.forEach(tab => {
                        getel(`${tab}-btn`).classList.remove("sel")
                        getel(tab).style.display = "none"
                    })
                    getel(btn.getAttribute("data-target-tab")).style.display = ""
                    btn.classList.add("sel")
                }
            })

            //INVENTORY ICONS
            const ICONS_TAB = getel("icons-tab")
            const ICON_CATEGORIES = getel("icon-categories")

            let getIconCategories = Object.keys(organisedIcons)
            let getOwnedIconCategories = []
            getIconCategories.forEach(category => {
                let getIconCategoryOwnedCount = 0
                organisedIcons[category].forEach(icon => {
                    if (userData.exclusive_icons.includes(icon.id) || icon.default == true) {
                        getIconCategoryOwnedCount++
                    }
                })
                if (getIconCategoryOwnedCount >= 1) {
                    getOwnedIconCategories.push(category)
                }
            })

            let checkedicon
            getOwnedIconCategories.forEach(category => {

                let getCategory = organisedIcons[category]

                let categoryButton = document.createElement("button")
                categoryButton.innerText = category
                categoryButton.id = `tab-icons-${category}`
                if (category == "default") categoryButton.classList.add("sel")
                ICON_CATEGORIES.appendChild(categoryButton)

                categoryButton.onclick = function () {
                    getOwnedIconCategories.forEach(cat => {
                        getel(`tab-icons-${cat}`).classList.remove("sel")
                        getel(`icons-grid-${cat}`).style.display = "none"
                        getel(`tab-icons-${category}`).classList.add("sel")
                        getel(`icons-grid-${category}`).style.display = ""
                    })
                }

                let grid = document.createElement("div")
                grid.classList.add("profile-grid")
                grid.id = `icons-grid-${category}`
                grid.style.display = "none"
                if (category == "default") grid.style.display = "";

                getCategory.forEach(icon => {
                    if (!userData.exclusive_icons.includes(icon.id) && icon.default == false) return;
                    let iconButton = document.createElement("button")
                    iconButton.classList.add("icon")
                    iconButton.id = icon.id
                    iconButton.style.backgroundImage = `url('/assets/profile/icons/${icon.category}/${icon.id}.png')`
                    grid.appendChild(iconButton)

                    if (userData.icon == icon.id) {
                        iconButton.classList.add("check");
                        checkedicon = iconButton
                    }

                    iconButton.onclick = async function () {
                        //if (iconName == userData.icon) return;
                        showUIConnection()
                        axios({
                            url: `${apiURL}/settings/icon`,
                            method: "POST",
                            headers: {
                                "authorization": localStorage.getItem("efc-usertoken")
                            },
                            data: {
                                icon: icon.id
                            },
                            timeout: 5000
                        }).then(res => {
                            hideUIConnection()
                            checkedicon.classList.remove("check")
                            iconButton.classList.add("check")
                            checkedicon = iconButton
                            getel('profile-icon').style.backgroundImage = `url('/assets/profile/icons/${category}/${icon.id}.png')`
                        }).catch(e => {
                            hideUIConnection()
                            console.error(e);
                            if (e.response && e.response.data) {
                                alert(e.response.data);
                            } else if (e.response) {
                                alert(e.response);
                            }
                        })
                    }
                })
                ICONS_TAB.appendChild(grid)
            })
            //INVENTORY ICONS

            //INVENTORY CRITTERS
            const CRITTERS_TAB = getel("critters-tab")
            const CRITTER_CATEGORIES = getel("critter-categories")

            const CRITTER_PREVIEW = document.createElement("div")
            CRITTER_PREVIEW.classList.add("critter-preview")
            CRITTER_PREVIEW.id = "critter-preview"

            const CRITTER_INFO = document.createElement("div")
            CRITTER_INFO.id = "critter-info"
            CRITTER_PREVIEW.appendChild(CRITTER_INFO)

            let getCritterCategories = Object.keys(organisedCritters)
            let getOwnedCritterCategories = []
            getCritterCategories.forEach(category => {
                let getCategoryOwnedCount = 0
                organisedCritters[category].forEach(critter => {
                    if (userData.critters.includes(critter.id) || critter.default == true) { // defaulting later when backend is open
                        getCategoryOwnedCount++
                    }
                })
                if (getCategoryOwnedCount >= 1) {
                    getOwnedCritterCategories.push(category)
                }
            })
            console.log(getOwnedCritterCategories)

            let checkedcritter
            let critterAlts = document.getElementById("critter-alts")
            getOwnedCritterCategories.forEach(category => {

                let getCategory = organisedCritters[category]

                let categoryButton = document.createElement("button")
                categoryButton.innerText = category
                categoryButton.id = `tab-critters-${category}`
                if (category == "default") categoryButton.classList.add("sel")
                CRITTER_CATEGORIES.appendChild(categoryButton)

                categoryButton.onclick = function () {
                    getOwnedCritterCategories.forEach(cat => {
                        getel(`tab-critters-${cat}`).classList.remove("sel")
                        getel(`critters-grid-${cat}`).style.display = "none"
                        getel(`tab-critters-${category}`).classList.add("sel")
                        getel(`critters-grid-${category}`).style.display = ""
                    })
                }

                let grid = document.createElement("div")
                grid.classList.add("profile-grid")
                grid.id = `critters-grid-${category}`
                grid.style.display = "none"
                if (category == "default") grid.style.display = "";

                getCategory.forEach(critter => {
                    if (!userData.critters.includes(critter.id) && critter.default == false) return;
                    let critterButton = document.createElement("button")
                    critterButton.classList.add("icon")
                    critterButton.id = critter.id
                    critterButton.style.backgroundImage = `url('/assets/sprites/critters/${critter.id}.png')`
                    grid.appendChild(critterButton)

                    if (userData.critter_selected.split("+")[0] == critter.id) {
                        critterButton.classList.add("check");
                        checkedcritter = critterButton
                        //CRITTER_PREVIEW.style.backgroundImage = `url('/assets/sprites/critters/${critter.id}.png')`
                        //CRITTER_INFO.innerText = critter.name
                        localStorage.setItem("efc-critter", userData.critter_selected)
                        renderSpriteThing(localStorage.getItem("efc-critter"))
                        if ("alts" in critter) {
                            critterAlts.style.display = ""
                            critterAlts.innerHTML = `
                            <option value="none">default</option>`
                            critter.alts.forEach(alt => {
                                critterAlts.innerHTML += `<option value="${alt}">${alt}</option>`
                            })
                            if (userData.critter_selected.split("+").length > 1) {
                                critterAlts.value = userData.critter_selected.split("+")[1]
                            }
                        } else {
                            critterAlts.style.display = "none"
                        }
                    }

                    critterButton.onclick = function () {
                        if (socket != null) {
                            socket.emit('changesprite', critter.id);
                            localStorage.setItem("efc-critter", critter.id);
                            clearSpritesArray()
                            renderSpriteThing(critter.id)

                            checkedcritter.classList.remove("check")
                            critterButton.classList.add("check")
                            checkedcritter = critterButton
                            CRITTER_PREVIEW.style.backgroundImage = `url('/assets/sprites/critters/${critter.id}.png')`
                            CRITTER_INFO.innerText = critter.name
                            if ("alts" in critter) {
                                critterAlts.style.display = ""
                                critterAlts.innerHTML = `
                            <option value="none">default</option>`
                                critter.alts.forEach(alt => {
                                    critterAlts.innerHTML += `<option value="${alt}">${alt}</option>`
                                })
                            } else {
                                critterAlts.style.display = "none"
                            }
                        }
                    }

                    critterAlts.onchange = function () {
                        let getCritter = localStorage.getItem("efc-critter")
                        if (getCritter) {
                            let getCritterNewString = getCritter.split("+")[0]
                            if (critterAlts.value != "none") {
                                getCritterNewString = `${getCritter}+${critterAlts.value}`
                            }
                            console.log(critterAlts.value)
                            console.log(getCritterNewString)
                            localStorage.setItem("efc-critter", getCritterNewString)
                            clearSpritesArray()
                            renderSpriteThing(getCritterNewString)
                            socket.emit('changesprite', getCritterNewString);
                        }
                    }
                })
                CRITTERS_TAB.appendChild(grid)
            })

            //CRITTERS_TAB.appendChild(CRITTER_PREVIEW)
            //INVENTORY CRITTERS

            //INVENTORY BANNERS
            const BANNERS_TAB = getel("banners-tab")
            const BANNERS_CATEGORIES = getel("banners-categories")

            let getBannerCategories = Object.keys(organisedBanners)
            let getOwnedBannerCategories = []
            getBannerCategories.forEach(category => {
                let getBannerCategoryOwnedCount = 0
                organisedBanners[category].forEach(banner => {
                    if (userData.banners.includes(banner.id) || banner.default == true) {
                        getBannerCategoryOwnedCount++
                    }
                })
                if (getBannerCategoryOwnedCount >= 1) {
                    getOwnedBannerCategories.push(category)
                }
            })

            let checkedbanner
            getOwnedBannerCategories.forEach(category => {

                let getCategory = organisedBanners[category]

                let categoryButton = document.createElement("button")
                categoryButton.innerText = category
                categoryButton.id = `tab-banners-${category}`
                if (category == "colour") categoryButton.classList.add("sel")
                BANNERS_CATEGORIES.appendChild(categoryButton)

                categoryButton.onclick = function () {
                    getOwnedBannerCategories.forEach(cat => {
                        getel(`tab-banners-${cat}`).classList.remove("sel")
                        getel(`banners-grid-${cat}`).style.display = "none"
                        getel(`tab-banners-${category}`).classList.add("sel")
                        getel(`banners-grid-${category}`).style.display = ""
                    })
                }

                let grid = document.createElement("div")
                grid.classList.add("profile-grid")
                grid.classList.add("banners")
                grid.id = `banners-grid-${category}`
                grid.style.display = "none"
                if (category == "colour") grid.style.display = "";

                getCategory.forEach(banner => {
                    if (!userData.banners.includes(banner.id) && banner.default == false) return;
                    let bannerButton = document.createElement("button")
                    bannerButton.classList.add("banner-col")
                    bannerButton.id = banner.id
                    //iconButton.style.background = `url('/assets/profile/icons/${icon.category}/${icon.id}.png')`

                    if (banner.col != "" && banner.col != "IMAGE") {
                        bannerButton.style.backgroundColor = banner.col
                    } else {
                        bannerButton.style.backgroundImage = `url('/assets/profile/banners/${banner.category}/${banner.id}.png')`
                    }

                    grid.appendChild(bannerButton)

                    if (userData.banner_selected == banner.id) {
                        bannerButton.classList.add("check");
                        checkedbanner = bannerButton
                    } else if (userData.badgeColor == banner.col) {
                        bannerButton.classList.add("check");
                        checkedbanner = bannerButton
                    }



                    bannerButton.onclick = async function () {
                        if (banner.col != "" && banner.col != "IMAGE") {
                            showUIConnection()
                            axios({
                                url: `${apiURL}/settings/colour`,
                                method: "POST",
                                headers: {
                                    "authorization": localStorage.getItem("efc-usertoken")
                                },
                                data: {
                                    colour: banner.col
                                },
                                timeout: 5000
                            }).then(res => {
                                hideUIConnection()
                                checkedbanner.classList.remove("check")
                                bannerButton.classList.add("check")
                                checkedbanner = bannerButton
                                getel('profile-banner').style.backgroundColor = banner.col;
                                getel("profile-banner").style.backgroundImage = ``
                            }).catch(e => {
                                hideUIConnection()
                                console.error(e);
                                if (e.response && e.response.data) {
                                    alert(e.response.data);
                                } else if (e.response) {
                                    alert(e.response);
                                }
                            })

                        } else {
                            showUIConnection()
                            axios({
                                url: `${apiURL}/settings/banner`,
                                method: "POST",
                                headers: {
                                    "authorization": localStorage.getItem("efc-usertoken")
                                },
                                data: {
                                    banner: banner.id
                                },
                                timeout: 5000
                            }).then(res => {
                                hideUIConnection()
                                checkedbanner.classList.remove("check")
                                bannerButton.classList.add("check")
                                checkedbanner = bannerButton
                                getel("profile-banner").style.backgroundImage = `url('/assets/profile/banners/${banner.category}/${banner.id}.png')`
                            }).catch(e => {
                                hideUIConnection()
                                console.error(e);
                                if (e.response && e.response.data) {
                                    alert(e.response.data);
                                    console.error(e.response.data)
                                } else if (e.response) {
                                    alert(e.response);
                                    console.error(e.response)
                                }
                            })
                        }
                    }
                })
                BANNERS_TAB.appendChild(grid)
            })
            // INVENTORY BANNERS

            // INVENTORY ITEMS
            const ITEMS_GRID = document.getElementById("items-grid")
            let registeredItems = []
            if (userData.items.length >= 1) {
                getel("items-tab-btn").innerText = `items (${userData.items.length})`
            }
            let itemindex = 0
            userData.items.forEach(item => {
                itemindex++
                if (registeredItems.includes(item)) {
                    let getEle = document.getElementById(`${item}-count`)
                    getEle.setAttribute("data-count", parseInt(getEle.getAttribute("data-count")) + 1)
                    getEle.innerText = `x${getEle.getAttribute("data-count")}`
                    return
                };
                registeredItems.push(item)

                const itemDiv = document.createElement("div")
                itemDiv.classList.add("item")
                itemDiv.id = `item-${item}`

                itemDiv.innerHTML = `
                                <div class="space-between">
                                    <img src="/assets/items/${item}.png" alt="">
                                    <div class="item-info">
                                        <span class="item-title" id="${item}-title">Christmas Calendar Voucher</span>
                                        <span class="item-desc" id="${item}-desc">Claim the earliest missed Advent Calendar reward.</span>
                                    </div>
                                </div>
                                <div class="space-between">
                                    <span id="${item}-count" data-count="1">x1</span>
                                    <button onclick="useitem('${item}')">Use</button>
                                </div>
                `

                ITEMS_GRID.appendChild(itemDiv)

                document.getElementById(`${item}-title`).innerText = itemJSON[item].name
                document.getElementById(`${item}-desc`).innerText = itemJSON[item].desc

                keywordConvert(document.getElementById(`${item}-desc`), 0, true)

            })
            // INVENTORY ITEMS

            sethide("window-profile", false)
            sethide("window-load", true)

        }).catch(e => {
            hideUIConnection()
            console.error(e)

            getel("window-missing").innerHTML += `<h2>${e.status} ${e.code}</h2>`

            let reason = ""

            switch (e.status) {
                case 404:
                    reason = "User Not Found"
                    break;
                default:
                    reason = e.message
                    break;
            }

            getel("window-missing").innerHTML += `<span>${reason}</span><br>`
            getel("window-missing").innerHTML += `<span>Stack trace:</span><br>`
            getel("window-missing").innerHTML += `<button onclick="logout()">force logout (could fix 401)</button><br>`
            getel("window-missing").innerHTML += `<span>${e.stack}</span>`

            sethide("window-missing", false)
            sethide("window-load", true)

        })

    } else {
        sethide("window-auth", false);
        sethide("window-load", true);
    }
}

let useditem = 0
function useitem(id) {
    useditem++
    let getItem = itemJSON[id]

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

    keywordConvert(getel(`item-modal-desc-${useditem}`), 0, true)

    useBTN.onclick = function () {
        showUIConnection()
        axios({
            url: `${apiURL}/user/item/${id}`,
            method: "POST",
            headers: {
                "authorization": localStorage.getItem("efc-usertoken")
            },
            timeout: 5000
        }).then(res => {
            hideUIConnection()

            switch (res.status) {
                case 200:
                    usemodal.remove()
                    window.location.reload()
                    break;
                default:
                    usemodal.remove()
                    showModal(`Could not use item ${getItem.name}`)
                    break;
            }

        }).catch(e => {
            hideUIConnection()
            console.error(e);
            if (e.response && e.response.data) {
                alert(e.response.data);
                console.error(e.response.data)
            } else if (e.response) {
                alert(e.response);
                console.error(e.response)
            }
        })
    }
}

getel("register").addEventListener("submit", async (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(getel("register")));
    if (data.password != data.confirmpassword) {
        getel("register-status").innerText = "Both passwords do not match!";
        return;
    }
    try {
        const verifyAuth = await axios.post(`${apiURL}/register`, data);
        if (verifyAuth) {
            localStorage.setItem('efc-usertoken', verifyAuth.data.token);
            history.pushState("", document.title, window.location.pathname);
            location.reload();
        }
    } catch (e) {
        console.error(e);
        if (e.response && e.response.data) {
            getel("register-status").innerText = e.response.data;
        } else if (e.response) {
            getel("register-status").innerText = e.response;
        }
    }
})
getel("login").addEventListener("submit", async (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(getel("login")));
    try {
        const verifyAuth = await axios.post(`${apiURL}/auth`, data);
        if (verifyAuth) {
            localStorage.setItem('efc-usertoken', verifyAuth.data.token);
            history.pushState("", document.title, window.location.pathname);
            location.reload();
        }
    } catch (e) {
        console.error(e);
        if (e.response && e.response.data) {
            getel("login-status").innerText = e.response.data;
        } else if (e.response) {
            getel("login-status").innerText = e.response;
        }
    }
})

function changeUsername() {
    const input = prompt("Enter your new username:")
    if (input != null) {
        axios({
            url: `${apiURL}/settings/username`,
            method: "POST",
            headers: {
                "authorization": localStorage.getItem("efc-usertoken")
            },
            data: {
                username: input
            },
            timeout: 5000
        }).then(res => {
            location.reload();
        }).catch(e => {
            console.error(e);
            if (e.response && e.response.data) {
                alert(e.response.data);
            } else if (e.response) {
                alert(e.response);
            }
        })
    } else {
        alert("Cancelled");
    }
}
function changePassword() {
    const input = prompt("Enter your new password:")
    if (input != null) {
        axios({
            url: `${apiURL}/settings/password`,
            method: "POST",
            headers: {
                "authorization": localStorage.getItem("efc-usertoken")
            },
            data: {
                password: input
            },
            timeout: 5000
        }).then(res => {
            location.reload();
        }).catch(e => {
            console.error(e);
            if (e.response && e.response.data) {
                alert(e.response.data);
            } else if (e.response) {
                alert(e.response);
            }
        })
    } else {
        alert("Cancelled");
    }
}

function logout() {
    localStorage.removeItem("efc-usertoken");
    localStorage.removeItem("efc-critter");
    location.reload();
}

function copyshare() {
    navigator.clipboard.writeText(`https://efc.nefarkitti.dev/user/#${userData.username}`)
}

window.addEventListener("hashchange", () => {
    if (!["#login", "#register"].includes(window.location.hash)) {
        location.reload();
    }
})

init()