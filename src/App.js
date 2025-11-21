import { useEffect } from "react";
import { useState } from "react";
import Menu from "./components/Menu.js";
import "leaflet/dist/leaflet.css"
import { MapContainer, Marker, Polyline, TileLayer, Popup } from "react-leaflet";
import { renderToString } from 'react-dom/server'
import BusIcon from "./components/BusIcon.js";
import L from 'leaflet'
import clsx from "clsx";
import { busStops } from'./busStops.js'
import BusStopMarker from './components/BusStopMarker.js'
import 'boxicons'

export default function App() {
  const [markers, setMarkers] = useState([])
  const [shownLines, setShownLines] = useState(["92A","92B","71A","71B","69A","69B", "72B", "72A"])
  const [routeLayers, setRouteLayers] = useState([])
  const [routeMarkers, setRouteMarkers] = useState([])
  const [busStopDepart, setBusStopDepart] = useState([])
  // const [searchBusBox, setSearchBusBox] = useState([])
  // const [searchTramBox, setSearchTramBox] = useState([])

  useEffect(() => {
    function loadVehicles() {
      try {
          // fetch('https://sweet-breeze-7498.szymon-pira.workers.dev/vehicles') // build
          fetch('/myBusServices/SchedulesService.svc/GetVehicles') // test
          .then(r => r.text())
          .then(xmlStr => {
            function reactToHTML(element) {return renderToString(element)}
            const parser = new DOMParser()
            const xml = parser.parseFromString(xmlStr, 'text/xml')

            const vehicles = Array.from(xml.getElementsByTagName('V')).map(v => {
              const obj = {}
              for (let attr of v.attributes) {
                obj[attr.name] = attr.value
              }
              const html = reactToHTML(<BusIcon nr={obj.nr} o={obj.o} nnr={obj.nnr} op={obj.op} nop={obj.nop} vt={obj.vt} id={obj.id}/>)
              obj.icon = L.divIcon({
                html,
                className: '',
                iconSize: [32, 32]
              })
              return obj
            })
            setMarkers(vehicles)
          })
      } catch (e) {
        console.log("Spieprzył się serwis:")
      }
    }
    loadVehicles()

    const interval = setInterval(() => {
      loadVehicles()
    }, 2500)

    return () => clearInterval(interval)
  }, [])

  function liveLines(vehicles) {
    const result = []
    const seen = new Set()
    for (const v of vehicles) {
      const line = (v.nr || v.nnr || '').trim()
      if (!line) continue
      if (!seen.has(line)) {
        seen.add(line)
        const typ = v.vt === "T" ? "T" : "A"
        result.push({
          linia: line,
          typ: typ
        })
      }
    }
    return result
  }
  const liveLinesList = liveLines(markers)


  async function loadRoute(routeId) {
    try {
      // const res = await  fetch(`https://sweet-breeze-7498.szymon-pira.workers.dev/routeVariant?nIdKursu=${routeId}`) // build
      const res = await  fetch(`/myBusServices/SchedulesService.svc/GetRouteVariantWithTransitPoints?nIdKursu=${routeId}`) // test
      const xmlStr = await res.text()
      const parser = new DOMParser()
      const xml = parser.parseFromString(xmlStr, "text/xml")
      const Tnodes = [...xml.getElementsByTagName("T")]
      const stopIdsList = Tnodes.map(item => {
        for (let attr of item.attributes) {
          if (attr.name === 'i1') return attr.value
        }
      })
      
      const stopNamesList = stopIdsList.map(id => {
        function reactToHTML(element) {return renderToString(element)}
        for (let item of busStops) {
          if (item.stop_id == id) {
            const html = reactToHTML(<BusStopMarker />)
            const icon = L.divIcon({
              html,
              className: '',
              iconSize: [32, 32]
            })
            return [item.stop_id, item.stop_name, [item.stop_lat, item.stop_lon], icon]
          }
        }
      })

      const busStopsMarkersIds = Tnodes.map(item => {
        const o = []
        for (let attr of item.attributes) {
          for (let item of busStops) {
            if (item.stop_id == attr.value)  o.push([item.stop_lat, item.stop_lon])
          }
        }
        return o
      })

      // const segments = Tnodes.map(T => {
      //   const pkts = [...T.getElementsByTagName("Pkt")]
      //   return pkts.map(p => [
      //     parseFloat(p.getAttribute("y")),
      //     parseFloat(p.getAttribute("x")),
      //   ]);
      // }).filter(seg => seg.length > 0)

      setRouteLayers(busStopsMarkersIds)
      setRouteMarkers(stopNamesList)
      console.log(stopNamesList)

    } catch (e) {
      console.error("Błąd trasy:", e)
    }
  }

  async function loadBusStopDepartures(busStopId) {
    try {
      // const res = await fetch(`https://sweet-breeze-7498.szymon-pira.workers.dev/getTimetable?nBusStopId=${busStopId}`) // build
      const res = await fetch(`/myBusServices/SchedulesService.svc/GetTimetableReal?nBusStopId=${busStopId}`) // test
      const xmlStr = await res.text()
      const parser = new DOMParser()
      const xml = parser.parseFromString(xmlStr, "text/xml")
      const Dnodes = [...xml.getElementsByTagName("D")]
      const departuresList = Dnodes.map(item => {
        const obj = {}
        for (let attr of item.attributes) obj[attr.name] = attr.value
        return obj
      })
      return setBusStopDepart(departuresList)
    } catch (e) {
      console.log("Coś się spi*****o", e)
    }
  }

  return (
    <div className="App">
      <MapContainer center={[51.75, 19.46667]} zoom={13}>
        <TileLayer
          
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" // https://www.google.cn/maps/vt?lyrs=m@189&gl=cn&x={x}&y={y}&z={z} https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png  https://{s}.basemaps.cartocdn.com/rastertiles/light_all/{z}/{x}/{y}.png
        />
        {markers.map(marker => (
          (shownLines.includes((marker.nr).trim()) || shownLines.includes((marker.nnr).trim()))
          &&<Marker position={[marker.y, marker.x]} key={marker.id} icon={marker.icon} eventHandlers={{click: () => loadRoute(marker.ik)}}></Marker>
        ))}
        {<Polyline positions={routeLayers} pathOptions={{color: 'black'}}></Polyline>}
        {routeMarkers.map(busStop => {
          return <Marker position={[busStop[2][0], busStop[2][1]]} key={busStop[0]} icon={busStop[3]} eventHandlers={{click: () => {setBusStopDepart([]); loadBusStopDepartures(busStop[0])}}}>
            <Popup>
              <div className="heading">
                <p>{busStop[1]} {busStop[0]}</p>
                <button className="reload" onClick={() => loadBusStopDepartures(busStop[0])}>
                  <i class='bx bx-refresh' ></i>
                </button>
              </div>
              <table>
                {busStopDepart ? <tr><th>Linia</th><th>Kierunek</th><th>Odjazd</th></tr> : "Czekaj"}
                {busStopDepart.map(depart => (
                  <tr key={depart.i} className={clsx((depart.m==2 || depart.m==1) ? "live" : "")}>
                    <td className="bus">{depart.r}</td>
                    <td className="dir">{depart.d}</td>
                    <td className="time">{depart.v}</td>
                  </tr>
                ))}
              </table>

            </Popup>
          </Marker>
        })}
      </MapContainer>
      

      <Menu liveLinesList={liveLinesList} shownLines={shownLines} setShownLines={setShownLines}/>
      {/* <div className={clsx("menuO", showMenu&&"menuOS")}>
        <div className="menu" onClick={() => setShowMenu(prev => !prev)} >[Kliknij] <box-icon type='solid' name='chevrons-right' color="#fff"></box-icon></div>
        <p className="header">Wybierz linie: (dostępne tylko wysyłające lokalizację)</p>
        <div className="linesContainer">
          <div className="busues">
            <ul>
              {liveLinesList.map(item => item.typ=="A" && (
                <li key={item.linia} className={clsx("item", shownLines.includes(item.linia)&&"selected")} style={{background: '#92a7e7'}}
                  onClick={() => setShownLines(prev => {
                    if (shownLines.includes(item.linia)) {
                      return prev.filter(x => x !== item.linia)
                    } else {
                      return [...prev, item.linia]
                    }
                  }
                )}
                >
                  {item.typ == "T" ? <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" ><path d="M16.375 2H7.621c-.224 0-1.399.065-2.503 1.351C4.031 4.616 4 5.862 4 6v11a2 2 0 0 0 2 2h1l-2 3h2.353l.667-1h8l.677 1H19l-2-3h1a2 2 0 0 0 2-2V6c.001-.188-.032-1.434-1.129-2.665C17.715 2.037 16.509 2 16.375 2zM10 4h4v2h-4V4zM7.5 17a1.5 1.5 0 1 1 .001-3.001A1.5 1.5 0 0 1 7.5 17zm9 0a1.5 1.5 0 1 1 .001-3.001A1.5 1.5 0 0 1 16.5 17zm1.5-5H6V8h12v4z"></path></svg> :
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" ><path d="M21 6.021c.003-.146-.007-1.465-1.3-2.735C18.427 2.036 17.143 2 17 2H6.996c-.239 0-1.493.063-2.708 1.302C3.036 4.578 3 5.859 3 6v3H2v3h1v6c0 .734.406 1.373 1 1.721V21a1 1 0 0 0 1 1h1a1 1 0 0 0 1-1v-1h10v1a1 1 0 0 0 1 1h1a1 1 0 0 0 1-1v-1.277A1.99 1.99 0 0 0 21 18v-6h1V9h-1V6.021zM9 4h6v2H9V4zM6.5 18a1.5 1.5 0 1 1 .001-3.001A1.5 1.5 0 0 1 6.5 18zm4.5-5H5V8h6v5zm6.5 5a1.5 1.5 0 1 1 .001-3.001A1.5 1.5 0 0 1 17.5 18zm1.5-5h-6V8h6v5z"></path></svg>}
                  {item.linia}
                </li>
              ))}
            </ul>
          </div>
          <div className="trams">
            <ul>
              {liveLinesList.map(item => item.typ=="T" && (
                <li key={item.linia} className={clsx("item", shownLines.includes(item.linia)&&"selected")} style={{background: '#ca7962'}}
                  onClick={() => setShownLines(prev => {
                    if (shownLines.includes(item.linia)) {
                      return prev.filter(x => x !== item.linia)
                    } else {
                      return [...prev, item.linia]
                    }
                  }
                )}
                >
                  {item.typ == "T" ? <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" ><path d="M16.375 2H7.621c-.224 0-1.399.065-2.503 1.351C4.031 4.616 4 5.862 4 6v11a2 2 0 0 0 2 2h1l-2 3h2.353l.667-1h8l.677 1H19l-2-3h1a2 2 0 0 0 2-2V6c.001-.188-.032-1.434-1.129-2.665C17.715 2.037 16.509 2 16.375 2zM10 4h4v2h-4V4zM7.5 17a1.5 1.5 0 1 1 .001-3.001A1.5 1.5 0 0 1 7.5 17zm9 0a1.5 1.5 0 1 1 .001-3.001A1.5 1.5 0 0 1 16.5 17zm1.5-5H6V8h12v4z"></path></svg> :
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" ><path d="M21 6.021c.003-.146-.007-1.465-1.3-2.735C18.427 2.036 17.143 2 17 2H6.996c-.239 0-1.493.063-2.708 1.302C3.036 4.578 3 5.859 3 6v3H2v3h1v6c0 .734.406 1.373 1 1.721V21a1 1 0 0 0 1 1h1a1 1 0 0 0 1-1v-1h10v1a1 1 0 0 0 1 1h1a1 1 0 0 0 1-1v-1.277A1.99 1.99 0 0 0 21 18v-6h1V9h-1V6.021zM9 4h6v2H9V4zM6.5 18a1.5 1.5 0 1 1 .001-3.001A1.5 1.5 0 0 1 6.5 18zm4.5-5H5V8h6v5zm6.5 5a1.5 1.5 0 1 1 .001-3.001A1.5 1.5 0 0 1 17.5 18zm1.5-5h-6V8h6v5z"></path></svg>}
                  {item.linia}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div> */}
    </div>
  )
}