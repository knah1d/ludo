package com.ludo.dto.response;

import com.ludo.model.Position;
import com.ludo.model.Token;
import com.ludo.model.enums.PositionType;

import java.util.HashMap;
import java.util.Map;

public class TokenDTO {
    private String id;
    private String color;
    private Map<String, Object> position;
    private boolean finished;

    public TokenDTO() {}

    public static TokenDTO from(Token t) {
        TokenDTO dto = new TokenDTO();
        dto.id = t.getId();
        dto.color = t.getColor().lowercase();
        dto.finished = t.isFinished();
        dto.position = toPositionMap(t.getPosition());
        return dto;
    }

    private static Map<String, Object> toPositionMap(Position p) {
        Map<String, Object> map = new HashMap<>();
        map.put("type", p.getType().name().toLowerCase());
        if (p.getType() == PositionType.TRACK && p.getTrackIndex() != null) {
            map.put("trackIndex", p.getTrackIndex());
        }
        if (p.getType() == PositionType.HOME_COLUMN) {
            if (p.getColumnIndex() != null) map.put("columnIndex", p.getColumnIndex());
            if (p.getColor() != null) map.put("color", p.getColor().lowercase());
        }
        return map;
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getColor() { return color; }
    public void setColor(String color) { this.color = color; }
    public Map<String, Object> getPosition() { return position; }
    public void setPosition(Map<String, Object> position) { this.position = position; }
    public boolean isFinished() { return finished; }
    public void setFinished(boolean finished) { this.finished = finished; }
}
