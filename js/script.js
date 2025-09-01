console.log('lets write the code of javascript');
let currentrec = new Audio();
let currentIndex = 0; // track current song index
let songs = [];
let currfolder;
 // keep songs global

async function getsongs(folder) {
    currfolder = folder;
    
    console.log("fetching folder",folder);
    let a = await fetch(`http://127.0.0.1:5500/${folder}`);
    let response = await a.text();

    let div = document.createElement("div");
    div.innerHTML = response;
    let as = div.getElementsByTagName("a");

    let songsList = [];
    for (let index = 0; index < as.length; index++) {
        const element = as[index];
        if (element.href.endsWith(".mp3")) {
            let fileName = decodeURIComponent(element.href.split(`${folder}`).pop()); // actual file with .mp3
            let cleanName = fileName
                .replace(".mp3", "")
                .replace(/[-_]/g, " ")
                .replace(/%20/g, " ")
                .replace(/\s+\d+(\s*\(\d+\))?$/, "")
                .replace(/\b\w/g, char => char.toUpperCase());

            songsList.push({ fileName, cleanName});
        }
    }
    return songsList;
}

function secondsToMinutesSeconds(seconds) {
    if (isNaN(seconds) || seconds < 0) {
        return "00:00";
    }
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60);
    return `${String(minutes).padStart(2, '0')}:${String(remainingSeconds).padStart(2, '0')}`;
}

function playMusic(index, pause = false) {
    currentIndex = index; // update global index
    currentrec.src = `${currfolder}/` + songs[index].fileName;

    if (!pause) {
        currentrec.play();
    }

    document.querySelector(".songinfo").innerHTML = decodeURI(songs[index].cleanName);
    document.querySelector(".songtime").innerHTML = "00:00 / 00:00";
    let songUL = document.querySelector(".song-list").getElementsByTagName("ul")[0];
    songUL.innerHTML =""
    for (const [i, song] of songs.entries()) {
        songUL.innerHTML += `
        <li data-index="${i}">
            <i class="fa-solid fa-music"></i>
            <div class="info">
                <div>${song.cleanName}</div>
                <div>Harneet</div>
            </div>
            <div class="playNow">
                <span>playnow</span>
                <p><i class="fa-solid fa-play"></i></p>
            </div>
        </li>`;
    }

    // song click
    Array.from(document.querySelector(".song-list").getElementsByTagName("li")).forEach(e => {
        e.addEventListener("click", () => {
            let index = parseInt(e.getAttribute("data-index"));
            playMusic(index);
        });
    });
    Array.from(document.getElementsByClassName("card")).forEach(card => {
        card.addEventListener("click", async (e) => {
            let folder = e.currentTarget.dataset.folder;  // folder from data-folder attribute
            console.log("Clicked folder:", folder);
    
            songs = await getsongs(`song/${folder}`);   // update global songs array
            playMusic(0, true);               // load first song but don’t auto play
        });
    });
   
}
async function displayAlbums() {
    let a = await fetch("http://127.0.0.1:5500/song/");
    let response = await a.text();
    let div = document.createElement("div");
    div.innerHTML = response;
    let anchors = div.getElementsByTagName("a")
   let array =  Array.from(anchors)
   for(let index =0 ; index<array.length;index++){
    const e = array[index];
   
   
          if (e.href.includes("song/")){
           let folder = (e.href.split("/").slice(-1)[0])
           //get the matadata of the folder
           let cardContainer = document.querySelector(".cart-container"); 
           let a = await fetch(`http://127.0.0.1:5500/song/${folder}/info.json`);
           let response = await a.json();
           console.log(response)
           
           cardContainer.innerHTML += `
            <div class="card" data-folder ="${folder}">
          <div class="play">
            <i class="fa-solid fa-play"></i>
        </div>
        <img src="song/${folder}/flower.jpg" alt="">
        <h2>${response.title}</h2>
        <p>${response.description}</p>
    </div>`;
           
        }
    }
    Array.from(document.getElementsByClassName("card")).forEach(card => {
        card.addEventListener("click", async (e) => {
            let folder = e.currentTarget.dataset.folder;  // folder from data-folder attribute
            console.log("Clicked folder:", folder);
    
            songs = await getsongs(`song/${folder}`);   // update global songs array
            playMusic(0, true);               // load first song but don’t auto play
        });
    }); 
      
}
   
    


async function main() {
    songs = await getsongs("song/ncs");
    playMusic(0, true);

   //display all the albums


    // get buttons
    let play = document.getElementById("play");
    let previous = document.getElementById("previous");
    let next = document.getElementById("next");

    // play / pause button
    play.addEventListener("click", () => {
        if (currentrec.paused) {
            currentrec.play();
            play.classList.remove("fa-play");
            play.classList.add("fa-pause");
        } else {
            currentrec.pause();
            play.classList.remove("fa-pause");
            play.classList.add("fa-play");
        }
    });

    // update time
    currentrec.addEventListener("timeupdate", () => {
        document.querySelector(".songtime").innerHTML =
        `${secondsToMinutesSeconds(currentrec.currentTime)} / ${secondsToMinutesSeconds(currentrec.duration)}`;
        document.querySelector(".circle").style.left = (currentrec.currentTime / currentrec.duration) * 100 + "%";
    });

    // seekbar
    document.querySelector(".seekbar").addEventListener("click", e => {
        let percent = (e.offsetX / e.target.getBoundingClientRect().width) * 100;
        document.querySelector(".circle").style.left = percent + "%";
        currentrec.currentTime = (currentrec.duration * percent) / 100;
    });

    // hamburger
    document.getElementById("hamburger").addEventListener("click", () => {
        document.querySelector(".left").style.left = "0";
    });
    document.getElementById("cum").addEventListener("click", () => {
        document.querySelector(".left").style.left = "-120%";
    });

    // previous button
    previous.addEventListener("click", () => {
        if (currentIndex > 0) {
            playMusic(currentIndex - 1);
        }
    });

    // next button
    next.addEventListener("click", () => {
        if (currentIndex < songs.length - 1) {
            playMusic(currentIndex + 1);
        }
    });
    //add an event to volume
    // Volume slider
let volumeSlider = document.getElementById("volume-slider");
volumeSlider.addEventListener("input", (e) => {
    currentrec.volume = e.target.value / 100;  // 0.0 to 1.0
});

let volumeIcon = document.querySelector(".fa-volume-high");
volumeIcon.addEventListener("click", () => {
    if (currentrec.muted) {
        currentrec.muted = false;
        volumeIcon.classList.replace("fa-volume-xmark", "fa-volume-high");
    } else {
        currentrec.muted = true;
        volumeIcon.classList.replace("fa-volume-high", "fa-volume-xmark");
    }
});


   

   
    
    
    
}

main();
displayAlbums();

