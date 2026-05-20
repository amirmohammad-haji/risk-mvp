import Phaser from 'phaser';
import { apiClient } from '../api/client';
import { store } from '../store/gameStore';

export class LobbyScene extends Phaser.Scene {
  private statusText!: Phaser.GameObjects.Text;
  private container!: HTMLDivElement;

  constructor() {
    super({ key: 'LobbyScene' });
  }

  create() {
    store.reset();
    this.createUI();
  }

  private createUI() {
    this.add.text(195, 60, 'RISK MVP', {
      fontSize: '32px',
      color: '#e94560',
      fontStyle: 'bold',
    }).setOrigin(0.5);

    this.add.text(195, 100, 'Turn-Based Strategy', {
      fontSize: '14px',
      color: '#aaaaaa',
    }).setOrigin(0.5);

    this.statusText = this.add.text(195, 780, '', {
      fontSize: '13px',
      color: '#ffcc00',
      wordWrap: { width: 340 },
      align: 'center',
    }).setOrigin(0.5);

    this.container = document.createElement('div');
    this.container.style.cssText = `
      position: absolute;
      top: 0; left: 0;
      width: 100%; height: 100%;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 0;
      pointer-events: none;
      font-family: Arial, sans-serif;
    `;

    this.container.innerHTML = `
      <div style="
        background: rgba(255,255,255,0.05);
        border: 1px solid rgba(255,255,255,0.15);
        border-radius: 12px;
        padding: 24px 20px;
        width: 320px;
        margin-bottom: 16px;
        pointer-events: all;
      ">
        <div style="color:#e94560; font-size:16px; font-weight:bold; margin-bottom:14px;">
          ➕ Create Game
        </div>

        <input id="create-name" type="text" placeholder="Your name"
          maxlength="20"
          style="
            width: 100%; padding: 10px 12px;
            background: rgba(255,255,255,0.08);
            border: 1px solid rgba(255,255,255,0.2);
            border-radius: 8px; color: white;
            font-size: 14px; margin-bottom: 10px;
            box-sizing: border-box; outline: none;
          "
        />

        <div style="color:#aaa; font-size:12px; margin-bottom:6px;">Number of players:</div>
        <div style="display:flex; gap:8px; margin-bottom:14px;">
          ${[2, 3, 4].map(n => `
            <button class="player-count-btn" data-count="${n}" style="
              flex:1; padding:8px 0;
              background: ${n === 2 ? '#e94560' : 'rgba(255,255,255,0.08)'};
              border: 1px solid ${n === 2 ? '#e94560' : 'rgba(255,255,255,0.2)'};
              border-radius: 8px; color: white;
              font-size: 14px; cursor: pointer;
            ">${n}</button>
          `).join('')}
        </div>

        <button id="create-btn" style="
          width: 100%; padding: 12px;
          background: #e94560; border: none;
          border-radius: 8px; color: white;
          font-size: 15px; font-weight: bold;
          cursor: pointer;
        ">Create Game</button>
      </div>

      <div style="
        background: rgba(255,255,255,0.05);
        border: 1px solid rgba(255,255,255,0.15);
        border-radius: 12px;
        padding: 24px 20px;
        width: 320px;
        pointer-events: all;
      ">
        <div style="color:#0f3460; font-size:16px; font-weight:bold; margin-bottom:14px; color:#4a9eff;">
          🔗 Join Game
        </div>

        <input id="join-name" type="text" placeholder="Your name"
          maxlength="20"
          style="
            width: 100%; padding: 10px 12px;
            background: rgba(255,255,255,0.08);
            border: 1px solid rgba(255,255,255,0.2);
            border-radius: 8px; color: white;
            font-size: 14px; margin-bottom: 10px;
            box-sizing: border-box; outline: none;
          "
        />

        <input id="join-gameid" type="text" placeholder="Game ID (e.g. gm_x7k2)"
          maxlength="20"
          style="
            width: 100%; padding: 10px 12px;
            background: rgba(255,255,255,0.08);
            border: 1px solid rgba(255,255,255,0.2);
            border-radius: 8px; color: white;
            font-size: 14px; margin-bottom: 14px;
            box-sizing: border-box; outline: none;
          "
        />

        <button id="join-btn" style="
          width: 100%; padding: 12px;
          background: #4a9eff; border: none;
          border-radius: 8px; color: white;
          font-size: 15px; font-weight: bold;
          cursor: pointer;
        ">Join Game</button>
      </div>
    `;

    document.body.appendChild(this.container);

    this.setupEvents();
  }

  private setupEvents() {
    let selectedCount = 2;

    this.container.querySelectorAll('.player-count-btn').forEach(btn => {
      (btn as HTMLButtonElement).addEventListener('click', () => {
        selectedCount = parseInt((btn as HTMLButtonElement).dataset.count ?? '2');
        this.container.querySelectorAll('.player-count-btn').forEach(b => {
          (b as HTMLButtonElement).style.background = 'rgba(255,255,255,0.08)';
          (b as HTMLButtonElement).style.borderColor = 'rgba(255,255,255,0.2)';
        });
        (btn as HTMLButtonElement).style.background = '#e94560';
        (btn as HTMLButtonElement).style.borderColor = '#e94560';
      });
    });

    const createBtn = this.container.querySelector('#create-btn') as HTMLButtonElement;
    createBtn.addEventListener('click', async () => {
      const nameInput = this.container.querySelector('#create-name') as HTMLInputElement;
      const name = nameInput.value.trim();

      if (!name) {
        this.setStatus('Please enter your name.', '#ff6b6b');
        return;
      }

      createBtn.disabled = true;
      createBtn.textContent = 'Creating...';
      this.setStatus('', '');

      try {
        const data = await apiClient.createGame(name, selectedCount);

        if (data.error) {
          this.setStatus(data.error, '#ff6b6b');
          createBtn.disabled = false;
          createBtn.textContent = 'Create Game';
          return;
        }

        store.gameId = data.gameId;
        store.playerId = data.playerId;
        store.gameState = data.gameState;
        store.lastVersion = data.gameState.version;

        this.setStatus(`Game created! ID: ${data.gameId}`, '#44ff88');
        this.time.delayedCall(3000, () => {
          this.removeUI();
          this.scene.start('GameScene');
        });
      } catch (err) {
        this.setStatus('Could not connect to server.', '#ff6b6b');
        createBtn.disabled = false;
        createBtn.textContent = 'Create Game';
      }
    });

    // Join game
    const joinBtn = this.container.querySelector('#join-btn') as HTMLButtonElement;
    joinBtn.addEventListener('click', async () => {
      const nameInput = this.container.querySelector('#join-name') as HTMLInputElement;
      const gameIdInput = this.container.querySelector('#join-gameid') as HTMLInputElement;
      const name = nameInput.value.trim();
      const gameId = gameIdInput.value.trim();

      if (!name) {
        this.setStatus('Please enter your name.', '#ff6b6b');
        return;
      }
      if (!gameId) {
        this.setStatus('Please enter a Game ID.', '#ff6b6b');
        return;
      }

      joinBtn.disabled = true;
      joinBtn.textContent = 'Joining...';
      this.setStatus('', '');

      try {
        const data = await apiClient.joinGame(gameId, name);

        if (data.error) {
          this.setStatus(data.error, '#ff6b6b');
          joinBtn.disabled = false;
          joinBtn.textContent = 'Join Game';
          return;
        }

        store.gameId = data.gameId ?? gameId;
        store.playerId = data.playerId;
        store.gameState = data.gameState;
        store.lastVersion = data.gameState.version;

        this.removeUI();
        this.scene.start('GameScene');
      } catch (err) {
        this.setStatus('Could not connect to server.', '#ff6b6b');
        joinBtn.disabled = false;
        joinBtn.textContent = 'Join Game';
      }
    });
  }

  private setStatus(msg: string, color: string) {
    this.statusText.setText(msg);
    this.statusText.setColor(color);
  }

  private removeUI() {
    if (this.container && this.container.parentNode) {
      this.container.parentNode.removeChild(this.container);
    }
  }

  shutdown() {
    this.removeUI();
  }
}