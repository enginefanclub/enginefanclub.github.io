const CALENDAR = document.getElementById("calendar")

async function init(params) {
    document.querySelectorAll("#reward").forEach(date => {
        date.innerHTML = ``
    })

    let calendar = await axios.get("/assets/jsons/seasonal/advent_calendar.json")
    calendar = calendar.data

    let i = 0
    document.querySelectorAll("#reward").forEach(date=>{
        let getReward = calendar[i]

        date.innerHTML = `<div class="reward" style="background-image: url('/assets/site/question_mark.png');"></div>`

        i++
    })

    document.getElementById("timeinfo").innerHTML += ` ${moment().format('MMMM Do YYYY, h:mm:ss a')}`
}

init()