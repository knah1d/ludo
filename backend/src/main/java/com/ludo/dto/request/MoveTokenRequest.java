package com.ludo.dto.request;

public class MoveTokenRequest {
    private String roomId;
    private String tokenId;

    public MoveTokenRequest() {}

    public String getRoomId() { return roomId; }
    public void setRoomId(String roomId) { this.roomId = roomId; }
    public String getTokenId() { return tokenId; }
    public void setTokenId(String tokenId) { this.tokenId = tokenId; }
}
