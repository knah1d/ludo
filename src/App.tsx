import { useNetworkStore } from '@/store/networkStore'
import { useStomp } from '@/hooks/useStomp'
import LobbyScreen from '@/components/Lobby/LobbyScreen'
import RoomLobby from '@/components/Lobby/RoomLobby'
import GameScreen from '@/components/GameScreen/GameScreen'

const BACKEND_URL = 'http://localhost:8080/ws'

export default function App() {
  useStomp(BACKEND_URL)
  const appPhase = useNetworkStore((s) => s.appPhase)

  if (appPhase === 'lobby') return <LobbyScreen />
  if (appPhase === 'room') return <RoomLobby />
  return <GameScreen />
}
