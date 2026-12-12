let apiURL = "https://engine.nefarkitti.dev/efc-backend"
if (["localhost", "127.0.0.1"].includes(window.location.hostname)) {
    apiURL = "http://localhost:3000"
}

const mail_list = document.getElementById("mail-list")

function list_mail() {
    mail_list.innerHTML = ``
    console.log(received_mail)
    if (received_mail.mail.length == 0 || received_mail.length == 0) {
        mail_list.innerHTML = `Your inbox is empty.`
        return;
    }
    for (let i = 0; i < received_mail.mail.length; i++) {
        const mail = received_mail.mail[i];

        let parseRead = JSON.parse(mail.read)

        mail_list.innerHTML += `
                <a id="mail-${i}">
                <span class="mail-title" id="mail-${i}-title">this is a new mail you received</span>
                <span class="mail-timestamp" id="mail-${i}-timestamp">3 days ago</span>
                <span class="mail-content" id="mail-${i}-content">
                    So yea. We're sending you this mail because we figured you needed compensation for what just
                    happened recently. Real sorry about allat, innit?
                    All's nice and good, yea?
                </span>

                <div id="mail-${i}-obtained-display" class="mail-obtained-display" style="display:none;">
                <span class="mail-obtained">Obtained:</span>
                <div class="mail-items" id="mail-${i}-obtained">
                    <div style="background-image:url('/assets/items/xmascalendarvoucher.png');"></div>
                </div>
                </div>

                <span class="mail-author" id="mail-${i}-author">sent by nefarkitti</span>
            </a>
                `

        document.getElementById(`mail-${i}-title`).innerText = mail.message_title
        document.getElementById(`mail-${i}-timestamp`).innerText = `${moment(mail.timestamp).fromNow()}`
        document.getElementById(`mail-${i}-content`).innerText = mail.message_content
        document.getElementById(`mail-${i}-author`).innerText = `sent by ` + mail.author_id
        if (mail.message_content == "") {
            document.getElementById(`mail-${i}-content`).remove()
        }
        if (mail.read == 1) {
            document.getElementById(`mail-${i}`).classList.add("read")
        }

        try {
            let parseItems = JSON.parse(mail.message_items)
            if (parseItems.length >= 1) {
                document.getElementById(`mail-${i}-obtained-display`).style.display = ""
                document.getElementById(`mail-${i}-obtained`).innerHTML = ``
                for (let j = 0; j < parseItems.length; j++) {
                    const mailItem = parseItems[j];

                    const newDiv = document.createElement("div")
                    newDiv.innerHTML = `<div>x${mailItem.count || 1}</div>`
                    newDiv.title = mailItem.id
                    switch (mailItem.type) {
                        case "item":
                            newDiv.style.backgroundImage = `url('/assets/items/${mailItem.id}.png')`
                            break;
                        case "currency":
                            switch (mailItem.id) {
                                case "baubles":
                                    newDiv.style.backgroundImage = `url('/assets/site/seasonal/xmas/deco/red_bauble.png')`
                                    break;
                                case "candies":
                                    newDiv.style.backgroundImage = `url('/assets/site/seasonal/halloween/candy_red.png')`
                                    break;
                                default:
                                    break;
                            }
                            break;
                        case "icon":
                            newDiv.style.backgroundImage = `url('/assets/profile/icons/${mailItem.id}.png')`
                            break;
                        case "critter":
                            newDiv.style.backgroundImage = `url('/assets/sprites/critters/${mailItem.id}.png')`
                            newDiv.classList.add("critter")
                            break;
                        case "banner":
                            newDiv.style.backgroundImage = `url('/assets/profile/banners/${mailItem.id}.png')`
                            newDiv.classList.add("bannerobtained")
                            break;
                        case "trophy":
                            break;
                        default:
                            break;
                    }

                    document.getElementById(`mail-${i}-obtained`).appendChild(newDiv)
                }
            }
        } catch (e) {
            console.error(e)
        }

    }

    axios({
        url: `${apiURL}/user/mail/read`,
        method: "POST",
        headers: {
            "authorization": localStorage.getItem("efc-usertoken")
        },
        timeout: 5000
    }).then(res => {
        console.log(res)
        console.log(`success`)
    }).catch(e => {
        console.error(e);
    })

}