// hi my name is emily

const ANNOUNCEMENT_OVERLAY = document.createElement("div")
ANNOUNCEMENT_OVERLAY.classList.add("announcement-overlay")

let sprites = [];
let announcementsArray = []
let spectators = [];
let received_mail = []

let socket = null;

function startSocket(withAddSprite) {
    if (localStorage.getItem("efc-identifier") == null) localStorage.setItem("efc-identifier", Date.now().toString())
    if (["localhost", "127.0.0.1"].includes(window.location.hostname)) {
        socket = io.connect("http://localhost:3000", {
            reconnect: true,
            reconnectionDelay: 1000,
            reconnectionDelayMax: 5000,
            reconnectionAttempts: Infinity,
            auth: {
                token: localStorage.getItem("efc-usertoken") == null ? localStorage.getItem('efc-identifier') : localStorage.getItem("efc-usertoken"),
                id: localStorage.getItem('efc-identifier')
            }
        });
    } else {
        socket = io.connect("https://engine.nefarkitti.dev", {
            path: "/efc-backend/socket.io/",
            reconnect: true,
            reconnectionDelay: 1000,
            reconnectionDelayMax: 5000,
            reconnectionAttempts: Infinity,
            auth: {
                token: localStorage.getItem("efc-usertoken") == null ? localStorage.getItem('efc-identifier') : localStorage.getItem("efc-usertoken"),
                id: localStorage.getItem('efc-identifier')
            }
        });
    }
    /**/
    socket.on('reconnect', (getsprites, announcements) => {
        announcementsArray = announcements
        if (withAddSprite) {
            getsprites.filter(data => data.id != null).forEach(data => {
                addSprite(data.id, false, data.ip, data.username)
            })
            socket.emit('addsprite')
        }
        spectators = getsprites.filter(data => data.id == null).map(x => {
            return x.ip
        })
    })
    if (withAddSprite) {

        socket.on('addsprite', (ip, id, username) => {
            console.log(id)
            addSprite(id, false, ip, username)
        })

        socket.on('delsprite', (ip) => {
            removeSprite(ip)
        })

        socket.on('changesprite', (ip, newid, oldid, username) => {
            removeSprite(ip)
            addSprite(newid, false, ip, username)
        })

        socket.on('disconnect', () => {
            sprites.filter(data => data.id != null).forEach(sprite => {
                removeSprite(sprite.identifier)
            })
            //window.location.href = "https://http.cat/418"
        })
        if (localStorage.getItem("efc-critter") != null) {
            addSprite(localStorage.getItem("efc-critter"), true)
        }
    } else {
        socket.on('reconnect', (sprites) => {
            socket.emit('addsprite')
        })
    }
    socket.on('addspectator', (ip) => {
        spectators.push(ip)
    })
    socket.on('delspectator', (ip) => {
        spectators.splice(spectators.indexOf(ip), 1)
    })
    socket.on('youarespectator', () => {
        spectators.push(localStorage.getItem('efc-identifier'))
    })
    socket.on("announcement", (packet) => {
        announcementsArray.push(packet)
    })
}
let e = setInterval(function () {
    if (document.body) { // wont scream if it doesnt exist now
        startSocket(typeof addSprite == "function")
        clearInterval(e);
    }
}, 1000)

let setup = false
function updateAnnouncements() {

    if (!setup && document.body) {
        document.body.appendChild(ANNOUNCEMENT_OVERLAY)
        setup = true
    }

    ANNOUNCEMENT_OVERLAY.innerHTML = ``

    for (let i = 0; i < announcementsArray.length; i++) {
        const announcement = announcementsArray[i];
        if (Date.now() > announcement.started + announcement.duration) {
            console.log(`announcement overstayed its welcome, goodbye!`)
            announcementsArray.splice(announcementsArray.map(e => e.id).indexOf(announcement.id), 1)
        }
    }

    let id = 0
    announcementsArray.forEach(announcement => {

        let newAnnouncement = document.createElement("div")
        newAnnouncement.classList.add("announcement")

        newAnnouncement.innerHTML = `
        <span class="extra">-- ANNOUNCEMENT --</span>
        <span class="author" id="ann-author-${id}"></span>
        <span class="content" id="ann-content-${id}"></span>
        <span class="extra">-- ANNOUNCEMENT --</span>
        `

        ANNOUNCEMENT_OVERLAY.appendChild(newAnnouncement)

        document.getElementById(`ann-author-${id}`).innerText = announcement.author
        document.getElementById(`ann-content-${id}`).innerText = announcement.content

        id++

    })

    let er = setInterval(() => {
        clearInterval(er)
        return updateAnnouncements()
    }, 1000);
}

updateAnnouncements()

function mail_init() {

    let apiURL = "https://engine.nefarkitti.dev/efc-backend"
    if (["localhost", "127.0.0.1"].includes(window.location.hostname)) {
        apiURL = "http://localhost:3000"
    }

    let getMailEl = document.getElementById("mail-tab")
    let getMailNotif = document.getElementById("mail-notif")

    axios({
        url: `${apiURL}/user/mail`,
        method: "GET",
        headers: {
            "authorization": localStorage.getItem("efc-usertoken")
        },
        timeout: 5000
    }).then(res => {
        getMailEl.style.display = ""
        received_mail = res.data

        if (!window.location.toString().split("/").includes("mail")) {
            let unread = 0
            res.data.mail.map(message => {
                if (!message.read.includes(res.data.user)) {
                    unread++
                }
            })
            getMailNotif.innerText = unread

            if (unread == 0) {
                getMailNotif.style.display = "none"
            }
        };

        if (typeof list_mail == "function") {
            list_mail()
        }

    }).catch(e => {
        console.error(e)
        switch (e.status) {
            case 404:
                getMailEl.style.display = ""
                break;
            case 401:
                console.log(`is not a logged in user to get mail`)
                break;
            default:
                break;
        }
    })
}

window.onload = function () {
    try {
        mail_init()
    } catch (error) {
        console.error(e)
        console.log(`Probably no axios, so im gonna try to force it`)
        let element = document.createElement('script');
        element.setAttribute('src', `https://unpkg.com/axios/dist/axios.min.js`);
        document.head.appendChild(element);
        setTimeout(() => {
            mail_init()
        }, 500);
    }
}

function get_server_version() {
    axios({
        url: `${apiURL}/version`,
        method: "GET",
        timeout: 5000
    }).then(res => {
        console.log(res.data)
    }).catch(e => {
        console.error(e)
    })
}