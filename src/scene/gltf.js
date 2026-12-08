import { useGLTF } from '@react-three/drei'

// Decoder Draco lokal (public/draco) supaya tidak bergantung CDN
useGLTF.setDecoderPath('/draco/')

export default useGLTF
