import hero from '../assets/hero.png'

export default function Hero() {
  return (
    <section className="hero">
      <div>
        <h1>Start Your Journey Today</h1>
        <h2 className="off">30% Off On Membership</h2>
        <p>
          Expert guidance and premium facilities dedicated to crushing your fitness goals. Start your
          transformation today with personalized workouts built for your success.
        </p>
        <p>
          <a className="btn" href="#dashboard">Let’s Start</a>
        </p>
      </div>
      <div className="art">
        <img src={hero} alt="Dumbbell, yoga mat and water bottle" />
      </div>
    </section>
  )
}
