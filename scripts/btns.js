const btns = document.getElementById("btns")
let getFooter = document.querySelector("footer")

let p = document.createElement("span")
p.classList.add("settings-tag")
p.innerHTML = `<a href="/settings/">site settings</a>`

getFooter.prepend(p)

btns.innerHTML += `
<a href="/"><img src="https://nefarkitti.github.io/btnlocker/btns/efc.gif"></a>
<a href="https://nefarkitti.dev/" target="_blank"><img src="https://nefarkitti.github.io/btnlocker/btns/nefarkitti.gif"></a>
<a href="https://firee.dev" target="_blank"><img src="https://nefarkitti.github.io/btnlocker/btns/fireedev.gif"></a>
<a><img src="/assets/site/btns/bestviewedondesktopbutton.gif"></a>
<a style="cursor:pointer;" id="mystery" title="Takes you to a random website."><img src="https://nightscaper2000.com/images/banners/mysterysite.gif"></a>
<a target="_blank"><img src="/assets/site/btns/image0.gif"></a>
<a href="https://mikeklubnika.com/" target="_blank"><img src="https://mikeklubnika.com/static/resources/mikeklubnika_badge2.gif"></a>
`

Array.prototype.random = function () {
    return this[Math.floor((Math.random() * this.length))];
}


let randomSites = [
    "https://nefarkitti.dev/gloob",
    "https://efc.nefarkitti.dev/duck/",
]

document.getElementById("mystery").onclick = function () {

    window.open(randomSites.random(), '_blank').focus();

}