const NAVBAR = document.getElementById("navbar")

NAVBAR.innerHTML = `
            <a href="/"><span>home</span></a>
            <a href="/games/"><span>games</span></a>
            <a href="/about/"><span>about</span></a>
            <a href="/user/"><span>user</span></a>
            <a href="/mail/" id="mail-tab" class="mail-tab" style="display:none;"><span>mail <div class="notif" id="mail-notif"></div></span></a>
            <a class="event xmas" href="/event/christmas/"><span id="xmas-event"><div class="icon" style="background-image:url('/assets/site/seasonal/xmas/christmas_tree.png');"></div>event</span></a>
` // only just now hit me how long and overly complex this is but whatever

if (["localhost", "127.0.0.1"].includes(window.location.hostname)) {
    document.title = `[PROD] ${document.title}`
}

let getAdvent = localStorage.getItem("efc-advent")

if (!getAdvent) {
    localStorage.setItem("efc-advent", 0)
    getAdvent = JSON.parse(localStorage.getItem("efc-advent", 0))
} else {
    getAdvent = JSON.parse(getAdvent)
}

let getDate = new Date

if (getDate.getUTCDate() > getAdvent) {

    let tab = document.getElementById("xmas-event")

    let present = document.createElement("div")
    present.classList.add("icon")
    present.style.marginRight = "0px"
    present.style.marginLeft = "2px"
    present.style.backgroundImage = "url('/assets/site/seasonal/xmas/present.png')"
    present.id = "xmas-present"

    tab.appendChild(present)

    tab.innerHTML += `<i class="new">NEW</i>`

}