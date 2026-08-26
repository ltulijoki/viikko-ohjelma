import React from 'react'

const Valilehdet = ({ valilehdet, valittu, klikkaus, uusi }) => {
  return (
    <div className="valilehdet">
      <div>
        {valilehdet.map((v, i) => (
          <button
            key={i}
            onClick={() => klikkaus(i)}
            className={i === valittu ? 'valittu' : ''}
          >
            {v || 'Nimetön'}
          </button>
        ))}
      </div>
      <button className="uusi" onClick={uusi}>
        +
      </button>
    </div>
  )
}

export default Valilehdet
