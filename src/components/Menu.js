import { useState } from 'react'
import "../css/Menu.css"
import clsx from 'clsx'

export default function Menu( {liveLinesList, shownLines, setShownLines} ) {
  const [showMenuLines, setShowMenuLines] = useState(true)
  const [showMenuTimetable, setShowMenuTimetable] = useState(false)
  const [showMenu, setShowMenu] = useState(false)

  return (
    <>
      <nav className={clsx(showMenu && "showMenu")}>
        <div className={clsx('nav-heading', showMenu && "rotateIcon")}>
          <i class='bx bxs-chevron-right' onClick={() => setShowMenu(prev => !prev)}></i>
        </div>
        <div className='linesContainer'>
          <div className='buses'>
            <h3>Autobusy</h3>

            <ul className='lines'>
              <li className='line'>
                <label>
                  <i class='bx bxs-bus VehicleIcon'></i>
                  <span>92A</span>
                </label>
              </li>
            </ul>
          </div>
          <div className='trams'>
            <h3>Tramwaje</h3>
        
          </div>
          {/* <ul style={!showMenu ? {display: "none"} : {}}>
            <li>Autobusy</li>
            <li>Tramwaje</li>
          
          </ul> */}
        </div>
      </nav>
      {/* <div className='linesCont'>
        <ul className='linesHeading'>
          <li>Wybierz linie: (dostępne tylko wysyłające lokalizację)</li>
          <li><i class='bx bx-x'></i></li>
        </ul>
        <div className='linesListCont'>b
          
          <ul>
            {liveLinesList.map(item => item.typ=="A" && (
              <li key={item.linia} className={clsx("item", shownLines.includes(item.linia) && "busItem")}
                onClick={() => setShownLines(prev => {
                  if (shownLines.includes(item.linia)) {
                    return prev.filter(x => x !== item.linia)
                  } else {
                    return [...prev, item.linia]
                  }
                }
              )}
              >
                <i class='bx bxs-bus VehicleIcon'></i>
                {item.linia}
              </li>
            ))}
          </ul>
          <ul>
            {liveLinesList.map(item => item.typ=="T" && (
              <li key={item.linia} className={clsx("item", shownLines.includes(item.linia) && "tramItem")}
                onClick={() => setShownLines(prev => {
                  if (shownLines.includes(item.linia)) {
                    return prev.filter(x => x !== item.linia)
                  } else {
                    return [...prev, item.linia]
                  }
                }
              )}
              >
                <i class='bx bxs-train VehicleIcon'></i>
                {item.linia}
              </li>
            ))}
          </ul>
        </div>
      </div> */}
    </>
  )
}
