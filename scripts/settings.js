const THEME_SELECT = document.getElementById("theme-select")
const FONT_SELECT = document.getElementById("font-select")
const FONT_SIZE_RANGE = document.getElementById("font-size-range")
const FONT_SIZE_DISPLAY = document.getElementById("font-size-display")
const PARK_VISIBILITY = document.getElementById("park-visibility")
const VISIBLE_CRITTERS_RANGE = document.getElementById("visible-critters-range")
const VISIBLE_CRITTERS_DISPLAY = document.getElementById("visible-critters-display")

let def = { // default settings
    theme: "",
    accessibility: {
        font: "default",
        font_mod: 0,
    },
    performance: {
        park: {
            enabled: true,
            visible_critters: 40,
        }
    }
}

let user_settings

FONT_SIZE_DISPLAY.innerText = `${FONT_SIZE_RANGE.value}px`

try {

    user_settings = JSON.parse(localStorage.getItem("efc-settings"))
    THEME_SELECT.value = user_settings.theme
    FONT_SELECT.value = user_settings.accessibility.font
    FONT_SIZE_RANGE.value = user_settings.accessibility.font_mod
    FONT_SIZE_DISPLAY.innerText = `${FONT_SIZE_RANGE.value}px`
    PARK_VISIBILITY.checked = user_settings.performance.park.enabled
    VISIBLE_CRITTERS_RANGE.value = user_settings.performance.park.visible_critters
    VISIBLE_CRITTERS_DISPLAY.innerText = VISIBLE_CRITTERS_RANGE.value

    Object.keys(def).forEach(key => { // parity
        console.log("HELP")
        if (!(key in user_settings)) {
            user_settings[key] = def[key]
        }
    })

    localStorage.setItem("efc-settings", JSON.stringify(user_settings))

} catch (e) {
    user_settings = def
    THEME_SELECT.value = "default"
    VISIBLE_CRITTERS_RANGE.value = 40
    VISIBLE_CRITTERS_DISPLAY.innerText = VISIBLE_CRITTERS_RANGE.value
    PARK_VISIBILITY.checked = true
    console.log(`could not load settings`)
    console.error(e)
}

THEME_SELECT.addEventListener("change", (e) => {
    user_settings.theme = THEME_SELECT.value
    localStorage.setItem("efc-settings", JSON.stringify(user_settings))
    location.reload()
})
FONT_SELECT.addEventListener("change", (e) => {
    user_settings.accessibility.font = FONT_SELECT.value
    localStorage.setItem("efc-settings", JSON.stringify(user_settings))
    location.reload()
})
FONT_SIZE_RANGE.addEventListener("change", (e) => {
    FONT_SIZE_DISPLAY.innerText = `${FONT_SIZE_RANGE.value}px`
    user_settings.accessibility.font_mod = parseInt(FONT_SIZE_RANGE.value)
    localStorage.setItem("efc-settings", JSON.stringify(user_settings))
    location.reload()
})
PARK_VISIBILITY.addEventListener("change", (e) => {
    user_settings.performance.park.enabled = PARK_VISIBILITY.checked
    localStorage.setItem("efc-settings", JSON.stringify(user_settings))
})
VISIBLE_CRITTERS_RANGE.addEventListener("change", (e) => {
    VISIBLE_CRITTERS_DISPLAY.innerText = VISIBLE_CRITTERS_RANGE.value
    user_settings.performance.park.visible_critters = VISIBLE_CRITTERS_RANGE.value
    localStorage.setItem("efc-settings", JSON.stringify(user_settings))
})

function clear_unused_ls() {

    localStorage.removeItem("efcxm-tree")
    localStorage.removeItem("efchw-doorcd")
    localStorage.removeItem("efchw-laston")

    window.location.reload()

}

let totalstorage = 0
Object.keys(localStorage).map(key => {
    if (!key.startsWith("efc")) return;
    totalstorage += key.length * 2
    totalstorage += localStorage[key].length * 2
})
let ext = "b"
if (totalstorage >= 1000) {
    ext = "kb"
    totalstorage /= 1000
}
if (totalstorage >= 1000) {
    ext = "mb"
    totalstorage /=100
}

document.getElementById(`ls`).innerText = `cleanup unused storage (~${totalstorage}${ext} total storage)`