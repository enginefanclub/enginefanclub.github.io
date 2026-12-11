
function getUniqueIdentifier() {
    let abc = ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J", "K", "L", "M", "N", "O", "P", "Q", "R", "S", "T", "U", "V", "W", "X", "Y", "Z"]
    return `${Date.now()}${abc.random()}`
}

function showUIConnection() {
    let apioverlay = document.createElement("div")
    apioverlay.classList.add("apioverlay")
    document.body.prepend(apioverlay)
}
function hideUIConnection() {
    if (document.querySelector(".apioverlay")) {
        document.querySelector(".apioverlay").remove()
    }
}

function showModal(html = "No HTML for this modal set", btns = []) {

    let getid = getUniqueIdentifier()

    let modaloverlay = document.createElement("div")
    modaloverlay.classList.add("overlay")

    let dialog = document.createElement("dialog")
    dialog.id = getid

    let dialogueContents = document.createElement("div")
    dialogueContents.innerHTML = html
    dialogueContents.classList.add("contents")

    dialog.appendChild(dialogueContents)

    let closeBTN = document.createElement("button")
    closeBTN.innerText = `Close`
    closeBTN.onclick = function () {
        modaloverlay.remove()
    }

    dialog.show()

    modaloverlay.appendChild(dialog)

    dialog.appendChild(document.createElement("hr"))

    let btnDiv = document.createElement("div")
    btnDiv.style.display = "flex"
    btnDiv.style.gap = "5px"
    btnDiv.style.justifyContent = "center"
    dialog.appendChild(btnDiv)

    btns.forEach(btn=>{
        btnDiv.appendChild(btn)
    })

    btnDiv.appendChild(closeBTN)

    document.body.prepend(modaloverlay)

    return modaloverlay

}

Array.prototype.random = function () {
    return this[Math.floor((Math.random() * this.length))];
}