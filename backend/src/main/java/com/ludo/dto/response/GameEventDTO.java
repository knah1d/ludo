package com.ludo.dto.response;

import com.ludo.engine.GameEvent;

public class GameEventDTO {
    private String type;
    private Object payload;

    public GameEventDTO() {}

    public static GameEventDTO from(GameEvent e) {
        GameEventDTO dto = new GameEventDTO();
        dto.type = e.getType();
        dto.payload = e.getPayload();
        return dto;
    }

    public String getType() { return type; }
    public void setType(String type) { this.type = type; }
    public Object getPayload() { return payload; }
    public void setPayload(Object payload) { this.payload = payload; }
}
