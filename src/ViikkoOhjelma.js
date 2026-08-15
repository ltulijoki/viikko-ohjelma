import React from 'react'
import { paivat, range, taustavari } from './tools'

const ViikkoOhjelma = ({ tapahtumat, Tapahtuma, otsikko, config = {} }) => {
  const getConf = (avain, oletus) => (avain in config ? config[avain] : oletus)

  const pv = Array.from(Array(7).keys()).filter(
    p => getConf('paivat', Array(7).fill(true))[p]
  )

  return (
    <table className={`viikkoohjelma pv${pv.length}`}>
      <caption>{otsikko}</caption>
      <thead>
        <tr>
          <th>Aika</th>
          {pv.map(paiva => (
            <th key={paiva}>{paivat[paiva]}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {range(getConf('alkaa', 0), getConf('loppuu', 23)).map(tunti => (
          <tr key={tunti}>
            <th>
              <span>{tunti}:00</span>
            </th>
            {pv.map(paiva => (
              <td key={paiva}>
                {Array.from(Array(getConf('sarakkeet', 1)).keys()).map(s =>
                  tapahtumat
                    .map(t => ({
                      ...t,
                      alkaa:
                        t.alkaa.h < getConf('alkaa', 0) &&
                        t.loppuu.h >= getConf('alkaa', 0)
                          ? { h: getConf('alkaa', 0), m: 0 }
                          : t.alkaa,
                      loppuu:
                        t.loppuu.h > getConf('loppuu', 23)
                          ? { h: getConf('loppuu', 23), m: 59 }
                          : t.loppuu,
                    }))
                    .filter(
                      t =>
                        t.paiva === paiva &&
                        t.alkaa.h === tunti &&
                        getConf('getSarake', () => 0)(t) === s
                    )

                    .map(t => (
                      <div
                        className="tapahtuma"
                        style={{
                          top: `${(t.alkaa.m / 60) * 100}%`,
                          left: `${(s * 100) / getConf('sarakkeet', 1)}%`,
                          height: `${(t.loppuu.h - t.alkaa.h + t.loppuu.m / 60 - t.alkaa.m / 60) * 5}em`,
                          width: `${100 / getConf('sarakkeet', 1)}%`,
                          backgroundColor: t.vari,
                          color: taustavari(t.vari),
                          borderColor: taustavari(t.vari),
                        }}
                        key={t.id}
                      >
                        <Tapahtuma tapahtuma={t} />
                      </div>
                    ))
                )}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  )
}

export default ViikkoOhjelma
