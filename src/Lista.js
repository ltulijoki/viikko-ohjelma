import React from 'react'
import { muotoileAika, paivat, taustavari } from './tools'

const Lista = ({ tapahtumat, getJarjestys }) => {
  return (
    <table className="lista">
      {Array.from(Array(7).keys())
        .filter(i => tapahtumat.map(t => t.paiva).includes(i))
        .map(p => (
          <tbody key={p}>
            <tr>
              <th colSpan={4}>{paivat[p]}</th>
            </tr>
            {tapahtumat
              .sort(getJarjestys)
              .filter(t => t.paiva === p)
              .map(t => (
                <tr
                  key={t.id}
                  style={{ color: t.vari, backgroundColor: taustavari(t.vari) }}
                >
                  <td>
                    <time>
                      {muotoileAika(t.alkaa.h, t.alkaa.m)}-<wbr />
                      {muotoileAika(t.loppuu.h, t.loppuu.m)}
                    </time>
                  </td>
                  <td>{t.data.hlo}</td>
                  <th>{t.nimi}</th>
                  <td>{t.data.lisa}</td>
                </tr>
              ))}
          </tbody>
        ))}
    </table>
  )
}

export default Lista
