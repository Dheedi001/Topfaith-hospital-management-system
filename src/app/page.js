'use client';
import Logo from "./Logo.svg";
import style from "./style.module.css";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function Home(){

  const [username, setUsername] = useState();
  const [password, setPassword] = useState();
  // const [error, serError] = useState("");
  const router = useRouter();

  const handleLogin = (e) =>{
    e.preventDefault();

    if (username === "admin" && password === "admin"){
      router.push('./Admin')
    }else if(username === "doctor" && password === "doctor"){
      router.push('./Doctor')

    }else{
      const errorSpan = document.getElementById('span');
        if (errorSpan){
          errorSpan.innerHTML = "Invalid Credentials";
        }
      }
    }

  return(
    <center>
      <div className={style.Home}>
        <div className={style.Header}>
          <img src={Logo.src}></img>
        </div>
        <br></br>
        <br></br>
        <br></br>
        <br></br>
        <br></br>
        <br></br>
        <br></br>
        <br></br>
        <div className={style.LoginBox}>
          <div className={style.Title}>
            <br></br>
            HOSPITAL MANAGEMENT SYSTEM
          </div>
          <br></br>
          <div className={style.Input}>
            <input type="text" placeholder="Username" id="Username" onChange={(e) =>setUsername(e.target.value)}/>
          </div>
          <br></br>
          <div className={style.Input}>
            <input
              type="password"
              placeholder="Password"
              id="Password"
              onChange={(e) => setPassword(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleLogin(e);
              }}
            ></input>
          </div>
            <span id="span" style={{color:'red'}}></span>
          <br></br>
          <br></br>
          <div className={style.Button}>
            <button onClick={handleLogin}>Login</button>
          </div>
        </div>
      </div>
    </center>
  )
}