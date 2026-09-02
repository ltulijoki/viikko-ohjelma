import React from 'react'
import { paivat } from './tools'

const Config = ({ config, setConfig, poista }) => {
  return (
    <div>
      <h3>Yleinen</h3>
      <div className="tekstikentta">
        <label>
          <span className="teksti">Taulukon otsikko</span>
          <input
            value={config.otsikko}
            onChange={event =>
              setConfig({ ...config, otsikko: event.target.value })
            }
          />
        </label>
      </div>
      <div>
        <label>
          <input
            type="checkbox"
            checked={config.montahenkiloa}
            onChange={event =>
              setConfig({
                ...config,
                montahenkiloa: event.target.checked,
              })
            }
          />
          Monta henkilöä
        </label>
      </div>
      <div className="tekstikentta">
        <label>
          <span className="teksti">Fonttikoko</span>
          <input
            type="number"
            value={config.koko}
            onChange={event =>
              setConfig({ ...config, koko: event.target.value })
            }
            style={{ width: '5ch' }}
          />
          % normaalista
        </label>
      </div>
      <button
        onClick={() =>
          window.confirm(
            config.otsikko
              ? `Haluatko varmasti poistaa viikko-ohjelman ${config.otsikko}?`
              : 'Haluatko varmasti poistaa nimettömän viikko-ohjelman?'
          ) && poista()
        }
      >
        Poista viikko-ohjelma
      </button>
      <h3>Näytettävät osat</h3>
      <div>
        <label>
          <input
            type="checkbox"
            checked={config.taulukko}
            onChange={event =>
              setConfig({ ...config, taulukko: event.target.checked })
            }
          />
          Näytä taulukko
        </label>
      </div>
      <div>
        <label>
          <input
            type="checkbox"
            checked={config.lista}
            onChange={event =>
              setConfig({ ...config, lista: event.target.checked })
            }
          />
          Näytä lista
        </label>
      </div>
      <h3>Taulukossa näkyvät päivät</h3>
      {paivat.map((p, i) => (
        <div key={i}>
          <label>
            <input
              type="checkbox"
              checked={config.paivat[i]}
              onChange={event =>
                setConfig({
                  ...config,
                  paivat: config.paivat.map((p, j) =>
                    j === i ? event.target.checked : p
                  ),
                })
              }
            />
            {p}
          </label>
        </div>
      ))}
      <h3>Taulukossa näkyvät ajat</h3>
      <div>
        <input
          type="number"
          value={config.alkaa}
          onChange={event => {
            if (event.target.valueAsNumber > 23) return
            setConfig({ ...config, alkaa: event.target.valueAsNumber })
          }}
          style={{ width: '4ch' }}
          min={0}
          max={23}
        />
        -
        <input
          type="number"
          value={config.loppuu + 1}
          onChange={event => {
            if (event.target.valueAsNumber > 24) return
            setConfig({ ...config, loppuu: event.target.valueAsNumber - 1 })
          }}
          style={{ width: '4ch' }}
          min={1}
          max={24}
        />
      </div>
    </div>
  )
}

export const asetuslista = () => ({
  otsikko: '',
  koko: '100',
  taulukko: true,
  lista: true,
  paivat: Array(7).fill(true),
  alkaa: 0,
  loppuu: 23,
  montahenkiloa: true,
})

export default Config
