package com.ludo.dto.response;

public class RoomInitResponse {
    private String roomId;
    private String roomCode;
    private String yourColor;
    private String yourPlayerId;
    private String jwt;

    public RoomInitResponse() {}

    public RoomInitResponse(String roomId, String roomCode, String yourColor, String yourPlayerId, String jwt) {
        this.roomId = roomId;
        this.roomCode = roomCode;
        this.yourColor = yourColor;
        this.yourPlayerId = yourPlayerId;
        this.jwt = jwt;
    }

    public String getRoomId() { return roomId; }
    public void setRoomId(String roomId) { this.roomId = roomId; }
    public String getRoomCode() { return roomCode; }
    public void setRoomCode(String roomCode) { this.roomCode = roomCode; }
    public String getYourColor() { return yourColor; }
    public void setYourColor(String yourColor) { this.yourColor = yourColor; }
    public String getYourPlayerId() { return yourPlayerId; }
    public void setYourPlayerId(String yourPlayerId) { this.yourPlayerId = yourPlayerId; }
    public String getJwt() { return jwt; }
    public void setJwt(String jwt) { this.jwt = jwt; }
}
