import { StyleSheet } from 'react-native';

export const globalStyles = StyleSheet.create({
  // Splash screen
  splashContainer: {
    flex: 1,
    backgroundColor: '#1a1a1a',
    justifyContent: 'center',
    alignItems: 'center',
  },
  splashTitle: {
    fontSize: 34,
    color: '#4CAF50',
    fontWeight: 'bold',
    marginBottom: 20,
  },

  // Title screen
  titleContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#121212',
    padding: 20,
  },
  gameTitle: {
    fontSize: 46,
    color: '#4CAF50',
    fontWeight: '900',
    marginBottom: 60,
    textAlign: 'center',
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 6,
    letterSpacing: 1,
  },
  playBtn: {
    backgroundColor: '#4CAF50',
    paddingVertical: 16,
    paddingHorizontal: 50,
    borderRadius: 14,
    marginBottom: 20,
    shadowColor: '#4CAF50',
    shadowOpacity: 0.4,
    shadowRadius: 10,
    elevation: 5,
  },
  playText: { color: '#fff', fontSize: 22, fontWeight: 'bold' },
  menuBtn: {
    backgroundColor: '#2c2c2c',
    paddingVertical: 12,
    paddingHorizontal: 30,
    borderRadius: 10,
    marginTop: 10,
  },
  menuText: { color: '#ccc', fontSize: 18 },

  // Add Players screen
container: {
  flex: 1,
  backgroundColor: '#121212',
  alignItems: 'center',
  justifyContent: 'flex-start',
  paddingTop: 30, // closer to the top
},

addPlayersTitle: {
  fontSize: 44,
  fontWeight: 'bold',
  color: '#4CAF50',
  marginBottom: 20,
  textAlign: 'center',
  textShadowColor: 'rgba(0,0,0,0.4)',
  textShadowOffset: { width: 1, height: 2 },
  textShadowRadius: 4,
},

  playerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1e1e1e',
    borderRadius: 12,
    padding: 10,
    marginVertical: 6,
    width: '90%',
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 2,
  },

  input: {
    flex: 1,
    backgroundColor: '#2c2c2c',
    color: '#fff',
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 8,
    fontSize: 18,
    fontWeight: '600',
    textAlign: 'center', // Centered player names
  },

  removeBtn: {
    marginLeft: 10,
    backgroundColor: '#ff4d4d',
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },

  removeText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },

  buttons: {
    marginTop: 40,
    width: '100%',
    alignItems: 'center',
  },

  addBtn: {
    backgroundColor: '#4CAF50',
    paddingVertical: 14,
    paddingHorizontal: 50,
    borderRadius: 12,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 3,
  },

  addText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },

  continueBtn: {
    backgroundColor: '#2c2c2c',
    paddingVertical: 14,
    paddingHorizontal: 60,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 3,
  },

  continueText: {
    color: '#ccc',
    fontSize: 18,
    fontWeight: 'bold',
  },

  disabled: { opacity: 0.5 },
});
