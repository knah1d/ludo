package com.ludo.service;

import com.ludo.model.Room;
import com.ludo.model.RoomConfig;
import com.ludo.model.enums.AIDifficulty;
import com.ludo.model.enums.PlayerColor;
import com.ludo.model.enums.RoomStatus;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class RoomServiceTest {

    private RoomService roomService;

    @BeforeEach
    void setUp() {
        roomService = new RoomService();
    }

    private RoomConfig defaultConfig() {
        return new RoomConfig(4, AIDifficulty.MEDIUM, null);
    }

    @Test
    void createRoom_success() {
        Room room = roomService.createRoom("session1", "Alice", defaultConfig());
        assertNotNull(room.getId());
        assertEquals(6, room.getId().length());
        assertEquals(RoomStatus.WAITING, room.getStatus());
        assertEquals(1, room.getPlayersCopy().size());
        assertEquals(PlayerColor.RED, room.getPlayersCopy().get(0).getColor());
        assertTrue(room.getPlayersCopy().get(0).isHost());
    }

    @Test
    void joinRoom_success_assignsNextColor() {
        Room room = roomService.createRoom("session1", "Alice", defaultConfig());
        String code = room.getId();

        Room joined = roomService.joinRoom(code, "session2", "Bob");
        assertEquals(2, joined.getPlayersCopy().size());

        boolean hasBlue = joined.getPlayersCopy().stream()
                .anyMatch(p -> p.getColor() == PlayerColor.BLUE);
        assertTrue(hasBlue);
    }

    @Test
    void joinRoom_roomNotFound_throws() {
        assertThrows(IllegalArgumentException.class,
                () -> roomService.joinRoom("XXXXXX", "session1", "Alice"));
    }

    @Test
    void joinRoom_fullRoom_throws() {
        RoomConfig config = new RoomConfig(2, AIDifficulty.MEDIUM, null);
        Room room = roomService.createRoom("s1", "Alice", config);
        String code = room.getId();
        roomService.joinRoom(code, "s2", "Bob");

        assertThrows(IllegalStateException.class,
                () -> roomService.joinRoom(code, "s3", "Charlie"));
    }

    @Test
    void startGame_notHost_throws() {
        Room room = roomService.createRoom("s1", "Alice", defaultConfig());
        String code = room.getId();
        roomService.joinRoom(code, "s2", "Bob");

        assertThrows(IllegalStateException.class,
                () -> roomService.startGame(code, "s2")); // s2 is not host
    }

    @Test
    void startGame_success_changesStatusToPlaying() {
        Room room = roomService.createRoom("s1", "Alice", defaultConfig());
        String code = room.getId();
        roomService.joinRoom(code, "s2", "Bob");

        roomService.startGame(code, "s1");

        Room updated = roomService.getRoom(code);
        assertEquals(RoomStatus.PLAYING, updated.getStatus());
        assertNotNull(updated.getGameState());
    }

    @Test
    void leaveRoom_hostLeaves_transfersHost() {
        Room room = roomService.createRoom("s1", "Alice", defaultConfig());
        String code = room.getId();
        roomService.joinRoom(code, "s2", "Bob");

        roomService.leaveRoom(code, "s1");

        Room updated = roomService.getRoom(code);
        assertEquals(1, updated.getPlayersCopy().size());
        assertTrue(updated.getPlayersCopy().get(0).isHost());
    }
}
