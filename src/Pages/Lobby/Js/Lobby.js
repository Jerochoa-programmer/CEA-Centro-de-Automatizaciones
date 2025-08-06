import React from "react";
import '../css/Lobby.css';
import '../../CSS/styles.css';

function Lobby(){
    return(
        <div className="LBB-container">
            {/*Establece el titulo del lobby*/}
            <div className="MAIN-Header">
                <h1 id="MAIN-title">CEA</h1>
                <h6 id="MAIN-subtitle">Centro de automatizaciones</h6>
            </div>
            {/*Establece la animación del lobby */}
              <div class="LBB-loader">
                <span><span></span><span></span><span></span><span></span></span>
                <div class="LBB-base">
                    <span></span>
                    <div class="LBB-face"></div>
                </div>
                </div>
                {/*Establece las particulas que tienen movimiento */}
                <div class="LBB-longfazers">
                <span></span><span></span><span></span><span></span>
            </div>
        </div>
    );
}
export default Lobby;