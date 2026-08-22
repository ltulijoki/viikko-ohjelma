import React, { useEffect, useState } from 'react'
import ViikkoOhjelma from './ViikkoOhjelma'
import { muotoileAika } from './tools'
import Muokkaaja from './Muokkaaja'
import Lista from './Lista'
import Config from './Config'

const Tapahtuma = ({ tapahtuma }) => {
  return (
    <div>
      <time>
        {muotoileAika(tapahtuma.alkaa.h, tapahtuma.alkaa.m)}-<wbr />
        {muotoileAika(tapahtuma.loppuu.h, tapahtuma.loppuu.m)}
      </time>
      <strong>{tapahtuma.nimi}</strong>
      <div>{tapahtuma.data.hlo}</div>
      <small style={{ display: 'block' }}>{tapahtuma.data.lisa}</small>
    </div>
  )
}

const App = () => {
  const [viikkoohjelmat, setViikkoohjelmat] = useState([
    {
      tapahtumat: [],
      henkilot: [],
      asetukset: {
        otsikko: '',
        koko: '100',
        taulukko: true,
        lista: true,
        paivat: Array(7).fill(true),
        alkaa: 0,
        loppuu: 23,
      },
    },
  ])
  const [valittu, setValittu] = useState(0)

  const tapahtumat = viikkoohjelmat[valittu].tapahtumat
  const setTapahtumat = uusi =>
    setViikkoohjelmat(
      viikkoohjelmat.map((vo, i) =>
        i === valittu ? { ...vo, tapahtumat: uusi } : vo
      )
    )
  const henkilot = viikkoohjelmat[valittu].henkilot
  const setHenkilot = uusi =>
    setViikkoohjelmat(
      viikkoohjelmat.map((vo, i) =>
        i === valittu ? { ...vo, henkilot: uusi } : vo
      )
    )
  const config = viikkoohjelmat[valittu].asetukset
  const setConfig = uusi =>
    setViikkoohjelmat(
      viikkoohjelmat.map((vo, i) =>
        i === valittu ? { ...vo, asetukset: uusi } : vo
      )
    )

  const getSarake = t => henkilot.indexOf(t.data.hlo)
  const getJarjestys = (a, b) => {
    const paivaEro = a.paiva - b.paiva
    if (paivaEro) return paivaEro
    const alkaaEro = a.alkaa.h * 60 + a.alkaa.m - (b.alkaa.h * 60 + b.alkaa.m)
    if (alkaaEro) return alkaaEro
    const loppuuEro =
      a.loppuu.h * 60 + a.loppuu.m - (b.loppuu.h * 60 + b.loppuu.m)
    if (loppuuEro) return loppuuEro
    return henkilot.indexOf(a.data.hlo) - henkilot.indexOf(b.data.hlo)
  }

  useEffect(() => {
    if (localStorage.viikkoohjelmat)
      setViikkoohjelmat(JSON.parse(localStorage.viikkoohjelmat))
  }, [])

  useEffect(() => {
    localStorage.viikkoohjelmat = JSON.stringify(viikkoohjelmat)
  }, [viikkoohjelmat])

  return (
    <div>
      <h1 className="eitulostu">Viikko-ohjelma</h1>
      <div className="jako">
        <section className="eitulostu">
          <h2>Asetukset</h2>
          <Config config={config} setConfig={setConfig} />
        </section>
        <section className="eitulostu">
          <h2>Muokkaa</h2>
          <Muokkaaja
            tapahtumat={tapahtumat}
            henkilot={henkilot}
            getJarjestys={getJarjestys}
            setTapahtumat={setTapahtumat}
            setHenkilot={setHenkilot}
          />
        </section>
      </div>
      {config.taulukko && (
        <section style={{ fontSize: `${config.koko}%` }}>
          <h2 className="eitulostu">Taulukko</h2>
          <ViikkoOhjelma
            tapahtumat={tapahtumat}
            Tapahtuma={Tapahtuma}
            otsikko={config.otsikko}
            config={{
              sarakkeet: henkilot.length,
              getSarake,
              paivat: config.paivat,
              alkaa: config.alkaa,
              loppuu: config.loppuu,
            }}
          />
        </section>
      )}
      {config.lista && (
        <section>
          <h2>Lista</h2>
          <Lista tapahtumat={tapahtumat} getJarjestys={getJarjestys} />
        </section>
      )}
    </div>
  )
}

export default App
