import React, { useEffect, useRef, useState } from 'react'
import { muotoileAika, paivat } from './tools'

const Muokkaaja = ({
  tapahtumat,
  henkilot,
  config,
  getJarjestys,
  setTapahtumat,
  setHenkilot,
}) => {
  const [tekstilaatikko, setTekstilaatikko] = useState('')
  const tekstilaatikkoRef = useRef()
  const [henkilolaatikko, setHenkilolaatikko] = useState('')
  const [tekstilaatikkoaMuokattu, setTekstilaatikkoaMuokattu] = useState(false)
  const [henkilolaatikkoaMuokattu, setHenkilolaatikkoaMuokattu] =
    useState(false)

  const nollaaTekstilaatikko = () => {
    tapahtumat.sort(getJarjestys)
    let uusi = []
    let paiva
    for (let i = 0; i < tapahtumat.length; i++) {
      const t = tapahtumat[i]
      if (t.paiva !== paiva) {
        uusi.push(`;${paivat[t.paiva]}`)
        paiva = t.paiva
      }
      const hlo = config.montahenkiloa ? `${t.data.hlo} ` : ''
      uusi.push(
        `${muotoileAika(t.alkaa.h, t.alkaa.m)}-${muotoileAika(t.loppuu.h, t.loppuu.m)} ${hlo}${t.nimi}`
      )
    }
    setTekstilaatikko(uusi.join('\n'))
  }

  useEffect(() => {
    nollaaTekstilaatikko()
  }, [tapahtumat])
  useEffect(() => {
    setHenkilolaatikko(henkilot.join('\n'))
  }, [henkilot])

  const virhe = (viesti, i) => {
    tekstilaatikkoRef.current.setCustomValidity(`Rivi ${i + 1}: ${viesti}`)
    tekstilaatikkoRef.current.reportValidity()
  }

  const tarkistaAika = (str, max, tyyppi, yksikko, i) => {
    const numero = Number(str)
    if (isNaN(numero)) {
      virhe(`${tyyppi}${yksikko} (${str}) ei ole numero.`, i)
      return
    }
    if (numero > max) {
      virhe(
        `${tyyppi}${yksikko} (${str}) on liian suuri. Syötä ${yksikko} välillä 0-${max}.`,
        i
      )
      return
    }
    return numero
  }

  const tarkistaAjat = (str, tyyppi, i) => {
    const erotin = str.indexOf(':')
    if (erotin < 0) {
      virhe(
        `${tyyppi}ajasta (${str}) puuttuu kaksoispiste. Syötä ${tyyppi.toLowerCase()}aika muodossa "tunnit:minuutit".`,
        i
      )
      return
    }
    const h = tarkistaAika(str.slice(0, erotin), 23, tyyppi, 'tunti', i)
    if (h === undefined) return
    const m = tarkistaAika(str.slice(erotin + 1), 59, tyyppi, 'minuutti', i)
    if (m === undefined) return
    return { h, m }
  }

  const getId = () =>
    tapahtumat.length ? Math.max(...tapahtumat.map(t => t.id)) + 1 : 1

  const tallenna = event => {
    event.preventDefault()
    const rivit = tekstilaatikko.split('\n')
    let uusi = []
    let paiva
    const id = getId()
    for (let i = 0; i < rivit.length; i++) {
      const rivi = rivit[i]
      if (!rivi) continue
      if (rivi[0] === ';') {
        paiva = paivat
          .map(p => p.toLowerCase())
          .indexOf(rivi.slice(1).toLowerCase())
        if (paiva < 0) {
          virhe(`Päivää ${rivi.slice(1).toLowerCase()} ei ole olemassa.`, i)
          return
        }
        continue
      }
      if (paiva === undefined) {
        virhe('Merkitse päivä ennen tapahtumia muodossa ";Päivä".', i)
        return
      }
      const ekaVali = rivi.indexOf(' ')
      if (ekaVali < 0) {
        virhe(
          config.montahenkiloa
            ? 'Välilyönti puuttuu. Syötä rivi muodossa "kellonaika henkilö tapahtuma".'
            : 'Välilyönti puuttuu. Syötä rivi muodossa "kellonaika tapahtuma".',
          i
        )
        return
      }
      const viiva = rivi.indexOf('-')
      if (viiva < 0 || viiva > ekaVali) {
        virhe(
          `Kellonajasta (${rivi.slice(0, ekaVali)}) puuttuu viiva. Syötä kellonaika muodossa "alkamisaika-loppumisaika".`,
          i
        )
        return
      }
      const alkaa = tarkistaAjat(rivi.slice(0, viiva), 'Alkamis', i)
      if (!alkaa) return
      const loppuu = tarkistaAjat(rivi.slice(viiva + 1, ekaVali), 'Loppumis', i)
      if (!loppuu) return
      const tokaVali = config.montahenkiloa
        ? rivi.indexOf(' ', ekaVali + 1)
        : ekaVali
      if (tokaVali < 0) {
        virhe(
          'Välilyönti puuttuu. Syötä rivi muodossa "kellonaika henkilö tapahtuma".',
          i
        )
        return
      }
      let hlo = null
      if (config.montahenkiloa) {
        hlo = rivi.slice(ekaVali + 1, tokaVali)
        if (!hlo) {
          virhe('Syötä henkilön nimi.', i)
          return
        }
      }
      const nimi = rivi.slice(tokaVali + 1)
      if (!nimi) {
        virhe('Syötä tapahtuman nimi', i)
        return
      }
      const p = paiva
      let vanha = tapahtumat.find(
        t =>
          t.paiva === p &&
          t.alkaa.h === alkaa.h &&
          t.alkaa.m === alkaa.m &&
          t.loppuu.h === loppuu.h &&
          t.loppuu.m === loppuu.m &&
          t.data.hlo === hlo &&
          t.nimi === nimi
      )
      if (!vanha) vanha = { vari: '#000000', data: {}, id: id + i }
      uusi.push({
        ...vanha,
        nimi,
        paiva,
        alkaa,
        loppuu,
        data: { ...vanha.data, hlo },
      })
    }
    setTapahtumat(uusi)
    setTekstilaatikkoaMuokattu(false)
  }

  const tallennaHenkilot = event => {
    event.preventDefault()
    setHenkilot(henkilolaatikko.split('\n'))
    setHenkilolaatikkoaMuokattu(false)
  }

  const onChange =
    (t, kentta, muu = {}) =>
    event => {
      const muuta = (vanha, uusi) => {
        const arvo = muu.tyyppi ? muu.tyyppi(uusi) : uusi
        if (muu.data) vanha.data[kentta] = arvo
        else vanha[kentta] = arvo
        return vanha
      }
      setTapahtumat(
        tapahtumat.map(t2 => (t === t2 ? muuta(t2, event.target.value) : t2))
      )
    }

  const onChangeAika = (t, kentta) => event => {
    const muuta = (vanha, uusi) => {
      vanha[kentta] = uusi
      return vanha
    }
    const osat = event.target.value.split(':')
    setTapahtumat(
      tapahtumat.map(t2 =>
        t === t2 ? muuta(t2, { h: Number(osat[0]), m: Number(osat[1]) }) : t2
      )
    )
  }

  return (
    <div style={{ textAlign: 'center' }}>
      {config.montahenkiloa && (
        <>
          <h3>Nimet</h3>
          <strong>
            Aloita syöttämällä henkilöiden nimet tähän laatikkoon omille
            riveilleen
          </strong>
          <textarea
            className="napillinenlaatikko"
            value={henkilolaatikko}
            onChange={event => {
              setHenkilolaatikko(event.target.value)
              setHenkilolaatikkoaMuokattu(true)
            }}
          ></textarea>
          <button
            onClick={tallennaHenkilot}
            disabled={!henkilolaatikkoaMuokattu}
          >
            Tallenna
          </button>
        </>
      )}
      <div className="jaettulaatikko">
        <h3 className="laatikonotsikko">Tapahtumat</h3>
        <div>
          Syötä viikko-ohjelma muodossa{' '}
          <code className="ib">
            Alkamisaika-loppumisaika {config.montahenkiloa && 'Henkilö'}{' '}
            Tapahtuman nimi
          </code>{' '}
          Syötä ajat muodossa <code className="ib">tunnit:minuutit</code> Erota
          viikonpäivät merkinnällä <code className="ib">;Viikonpäivä</code>
          <strong style={{ display: 'block' }}>
            Tämän lomakkeen käyttäminen olemassaolevan rivin muokkaukseen
            poistaa kyseisen rivin värin ja lisätiedot.
          </strong>
          <textarea
            className="napillinenlaatikko"
            value={tekstilaatikko}
            onChange={event => {
              setTekstilaatikko(event.target.value)
              setTekstilaatikkoaMuokattu(true)
              tekstilaatikkoRef.current.setCustomValidity('')
            }}
            ref={tekstilaatikkoRef}
          ></textarea>
          <button onClick={tallenna} disabled={!tekstilaatikkoaMuokattu}>
            Tallenna
          </button>
        </div>
        {tekstilaatikkoaMuokattu ? (
          <div>
            <p style={{ fontSize: '1.5em' }}>
              Et voi käyttää molempia muokkauslomakkeita yhtäaikaa
            </p>
            <p>
              Käyttääksesi tätä lomaketta tallenna ensin ylempi lomake tai
              peruuta siihen tekemäsi muutokset.
            </p>
            <p>
              <button
                style={{ width: 'max-content', margin: 'auto' }}
                onClick={() => {
                  nollaaTekstilaatikko()
                  setTekstilaatikkoaMuokattu(false)
                }}
              >
                Peruuta ylemmän lomakkeen muutokset
              </button>
            </p>
          </div>
        ) : (
          <div style={{ height: '20em', resize: 'vertical', overflow: 'auto' }}>
            <table style={{ margin: 'auto' }}>
              <thead>
                <tr>
                  <th>Päivä</th>
                  <th>Alkaa</th>
                  <th>Loppuu</th>
                  <th>Tapahtuman nimi</th>
                  {config.montahenkiloa && <th>Henkilö</th>}
                  <th>Väri</th>
                  <th>Lisätiedot</th>
                </tr>
              </thead>
              <tbody>
                {tapahtumat.sort(getJarjestys).map(t => (
                  <tr key={t.id}>
                    <td>
                      <select
                        value={t.paiva}
                        onChange={onChange(t, 'paiva', { tyyppi: Number })}
                      >
                        {paivat.map((p, i) => (
                          <option value={i} key={i}>
                            {p}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td>
                      <input
                        type="time"
                        value={muotoileAika(t.alkaa.h, t.alkaa.m, true)}
                        onChange={onChangeAika(t, 'alkaa')}
                      />
                    </td>
                    <td>
                      <input
                        type="time"
                        value={muotoileAika(t.loppuu.h, t.loppuu.m, true)}
                        onChange={onChangeAika(t, 'loppuu')}
                      />
                    </td>
                    <td>
                      <input
                        type="text"
                        value={t.nimi}
                        onChange={onChange(t, 'nimi')}
                      />
                    </td>
                    {config.montahenkiloa && (
                      <td>
                        <select
                          value={t.data.hlo}
                          onChange={onChange(t, 'hlo', { data: true })}
                        >
                          {henkilot.map(h => (
                            <option key={h}>{h}</option>
                          ))}
                        </select>
                      </td>
                    )}
                    <td>
                      <input
                        type="color"
                        value={t.vari}
                        onChange={onChange(t, 'vari')}
                      />
                    </td>
                    <td>
                      <textarea
                        value={t.data.lisa}
                        onChange={onChange(t, 'lisa', { data: true })}
                      ></textarea>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}

export default Muokkaaja
