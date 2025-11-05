import React, { useState, useEffect, useRef } from "react";

import './Stopwatch.css'

const Stopwatch = () => {

  const [time, setTime] = useState({

    hours: 0,
    minutes: 0,
    seconds: 0,
    centiseconds: 0,

  });


  const [isRunning, setIsRunning] = useState(false);

  const intervalRef = useRef(null);

  useEffect(() => {

    if (isRunning) {

      intervalRef.current = setInterval(() => {

        setTime((prevTime) => {

          let { hours, minutes, seconds, centiseconds } = prevTime;


          centiseconds += 1;

          if (centiseconds === 100) {

            centiseconds = 0; 
            seconds += 1;
          }

          if (seconds === 60) {

            seconds = 0;
            minutes += 1;

          }

          if (minutes === 60) {

            minutes = 0;

            hours += 1;

          }

          return { hours, minutes, seconds, centiseconds };

        });

      }, 10);

    } else if (!isRunning && intervalRef.current !== null) {

      clearInterval(intervalRef.current);
      intervalRef.current = null;

    }

    return () => clearInterval(intervalRef.current);
  }, [isRunning]);


  const handleStart = () => setIsRunning(true);
  const handleStop = () => setIsRunning(false);
  const handleReset = () => {
    setIsRunning(false);
    setTime({ hours: 0, minutes: 0, seconds: 0, centiseconds: 0 });
  };


  const formatTime = (unit) => (unit < 10 ? `0${unit}` : unit);

  return (

    <div className="container">

      <div className="stopwatch">

        <span>{formatTime(time.hours)}</span> :{" "}

        <span>{formatTime(time.minutes)}</span> :{" "}

        <span>{formatTime(time.seconds)}</span> :{" "}

        <span className="centiseconds">{formatTime(time.centiseconds)}</span>

      </div>

      <div className="buttons">

        <button onClick={handleStart}>Start</button>

        <button onClick={handleStop}>Stop</button>

        <button onClick={handleReset}>Reset</button>

      </div>
    </div>
  );
};

export default Stopwatch;

