// start keywords with $
const Keywords = {
    CUR_BAUBLES: {
        name: "Baubles",
        icon_path: "/assets/site/seasonal/xmas/deco/red_bauble.png"
    },
    CUR_CANDIES: {
        name: "Candies",
        icon_path: "/assets/site/seasonal/halloween/candy_red.png"
    },
    CUR_BAL: {
        name: "Caps",
        icon_path: "/assets/site/caps.png"
    }
}

const KeywordsArray = Object.keys(Keywords)

function keywordConvert(HTMLElement, addSize=0, showWord = false) {

    let getText = HTMLElement.innerText

    if (getText.length <= 1) return console.warn(`<KW> No text found or too small for `, HTMLElement);

    let getSplit = getText.split(" ")
    let getFontSize = parseInt(window.getComputedStyle(HTMLElement).fontSize)

    let foundPotentialKeywords = []
    for (let i = 0; i < getSplit.length; i++) {
        const word = getSplit[i];
        if (word.startsWith("$")) {
            foundPotentialKeywords.push({
                word: word.slice(1, word.length),
                index: i
            })
        }
    }

    foundPotentialKeywords.forEach(kw => {
        if (!KeywordsArray.includes(kw.word)) {
            console.warn(`<KW> ${kw.word} was marked, but is not a registered key word.`)
        }

        let getKeyword = Keywords[kw.word]
        let a = ""
        if (showWord) {
            a = getKeyword.name
        }

        getSplit[kw.index] = `
        <span class="keyword">
        <img title="${getKeyword.name}" alt="${getKeyword.name}" class="keyword-icon" src="${getKeyword.icon_path}" style="width:${getFontSize + addSize}px;">${a}</span>`
    })

    HTMLElement.innerHTML = getSplit.join(" ") // fix weird spacing later

    foundPotentialKeywords = []
}

