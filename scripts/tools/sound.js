function playSoundEffect(url, t = 0, looped = false) {

    let sound = document.createElement("audio")
    sound.src = url
    sound.setAttribute("playsinline", "")
    sound.setAttribute("autoplay", "autoplay")
    sound.loop = looped
    document.body.appendChild(sound)

    sound.onloadedmetadata = function () {
        sound.play()
        let dura = sound.duration * 1000
        if (t>=1) dura = t;
        setTimeout(() => {
            sound.remove()
            if (looped) {
                playSoundEffect(url, t, looped)
            }
        }, dura);
    };

}