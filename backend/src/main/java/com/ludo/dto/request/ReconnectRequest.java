package com.ludo.dto.request;

public class ReconnectRequest {
    private String roomId;
    private String jwt;

    public ReconnectRequest() {}

    public String getRoomId() { return roomId; }
    public void setRoomId(String roomId) { this.roomId = roomId; }
    public String getJwt() { return jwt; }
    public void setJwt(String jwt) { this.jwt = jwt; }
}
