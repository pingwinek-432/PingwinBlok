import React from 'react';
import styles from './pingwin-snake.css';

const SIZE = 16;
const makeFood = snake => {
    let point;
    do {
        point = {
            x: Math.floor(Math.random() * SIZE),
            y: Math.floor(Math.random() * SIZE)
        };
    } while (snake.some(part => part.x === point.x && part.y === point.y));
    return point;
};

class PingwinSnake extends React.Component {
    constructor (props) {
        super(props);
        const snake = [{x: 7, y: 8}, {x: 6, y: 8}, {x: 5, y: 8}];
        let best = 0;
        try {
            best = Number(window.localStorage.getItem('pingwin-snake-best')) || 0;
        } catch (error) {
            best = 0;
        }
        this.state = {
            open: false,
            mode: 'neon',
            snake,
            food: makeFood(snake),
            score: 0,
            best,
            paused: false,
            gameOver: false
        };
        this.direction = {x: 1, y: 0};
        this.nextDirection = {x: 1, y: 0};
        this.interval = null;
        this.handleKeyDown = this.handleKeyDown.bind(this);
        this.toggleOpen = this.toggleOpen.bind(this);
        this.resetGame = this.resetGame.bind(this);
        this.syncTimer = this.syncTimer.bind(this);
    }

    componentDidMount () {
        window.addEventListener('keydown', this.handleKeyDown);
    }

    componentDidUpdate () {
        this.syncTimer();
    }

    componentWillUnmount () {
        window.removeEventListener('keydown', this.handleKeyDown);
        if (this.interval) window.clearInterval(this.interval);
    }

    syncTimer () {
        const shouldRun = this.state.open && !this.state.paused && !this.state.gameOver;
        if (shouldRun && !this.interval) {
            this.interval = window.setInterval(this.tick, 145);
        } else if (!shouldRun && this.interval) {
            window.clearInterval(this.interval);
            this.interval = null;
        }
    }

    handleKeyDown (event) {
        if (!this.state.open) return;
        if (event.code === 'Space') {
            event.preventDefault();
            if (!this.state.gameOver) this.setState(state => ({paused: !state.paused}));
            return;
        }
        const keys = {
            ArrowUp: {x: 0, y: -1},
            ArrowDown: {x: 0, y: 1},
            ArrowLeft: {x: -1, y: 0},
            ArrowRight: {x: 1, y: 0}
        };
        const next = keys[event.key];
        if (!next) return;
        event.preventDefault();
        if (next.x !== -this.direction.x || next.y !== -this.direction.y) {
            this.nextDirection = next;
        }
    }

    tick = () => {
        this.setState(previous => {
            this.direction = this.nextDirection;
            const head = {
                x: previous.snake[0].x + this.direction.x,
                y: previous.snake[0].y + this.direction.y
            };
            const ate = head.x === previous.food.x && head.y === previous.food.y;
            const body = ate ? previous.snake : previous.snake.slice(0, -1);
            const hitWall = head.x < 0 || head.y < 0 || head.x >= SIZE || head.y >= SIZE;
            const hitBody = body.some(part => part.x === head.x && part.y === head.y);
            if (hitWall || hitBody) return {gameOver: true};
            const snake = [head, ...body];
            const score = previous.score + (ate ? 10 : 0);
            const best = Math.max(previous.best, score);
            if (best > previous.best) {
                try {
                    window.localStorage.setItem('pingwin-snake-best', String(best));
                } catch (error) {
                    // The game still works when browser storage is unavailable.
                }
            }
            return {
                snake,
                food: ate ? makeFood(snake) : previous.food,
                score,
                best
            };
        });
    };

    toggleOpen () {
        this.setState(state => ({open: !state.open}));
    }

    resetGame () {
        const snake = [{x: 7, y: 8}, {x: 6, y: 8}, {x: 5, y: 8}];
        this.direction = {x: 1, y: 0};
        this.nextDirection = {x: 1, y: 0};
        this.setState({
            snake,
            food: makeFood(snake),
            score: 0,
            paused: false,
            gameOver: false
        });
    }

    render () {
        const {open, mode, snake, food, score, best, paused, gameOver} = this.state;
        const cells = [];
        for (let y = 0; y < SIZE; y++) {
            for (let x = 0; x < SIZE; x++) {
                const isSnake = snake.some(part => part.x === x && part.y === y);
                const isHead = snake[0].x === x && snake[0].y === y;
                const isFood = food.x === x && food.y === y;
                cells.push(
                    <div
                        className={[
                            styles.cell,
                            isSnake ? styles.snakeCell : '',
                            isHead ? styles.headCell : '',
                            isFood ? styles.foodCell : ''
                        ].join(' ')}
                        key={`${x}-${y}`}
                    />
                );
            }
        }

        return (
            <div className={styles.widget}>
                <button
                    className={styles.launcher}
                    type="button"
                    onClick={this.toggleOpen}
                    aria-label={open ? 'Zamknij Pingwin Snake' : 'Otwórz Pingwin Snake'}
                    title="Pingwin Snake"
                >
                    🐧
                    <span>Snake</span>
                </button>
                {open && (
                    <section className={styles.panel} aria-label="Pingwin Snake">
                        <header className={styles.header}>
                            <div>
                                <strong>🐧 Pingwin Snake</strong>
                                <small>Mała przerwa podczas kodowania</small>
                            </div>
                            <button type="button" className={styles.close} onClick={this.toggleOpen} aria-label="Zamknij">×</button>
                        </header>
                        <div className={styles.modes}>
                            <button type="button" className={mode === 'neon' ? styles.activeMode : ''} onClick={() => this.setState({mode: 'neon'})}>Neon</button>
                            <button type="button" className={mode === 'nokia' ? styles.activeMode : ''} onClick={() => this.setState({mode: 'nokia'})}>Nokia 3310</button>
                            <button type="button" className={mode === 'google' ? styles.activeMode : ''} onClick={() => this.setState({mode: 'google'})}>Google</button>
                        </div>
                        <div className={`${styles.board} ${mode === 'nokia' ? styles.nokia : (mode === 'neon' ? styles.neon : styles.google)}`} role="img" aria-label={`Plansza gry. Wynik: ${score}`}>
                            {cells}
                        </div>
                        <div className={styles.score}>
                            <span>Wynik: <b>{score}</b></span>
                            <span>Rekord: <b>{best}</b></span>
                        </div>
                        <p className={styles.help}>Sterowanie: strzałki · Pauza: spacja</p>
                        {gameOver ? <p className={styles.status}>Koniec gry!</p> : null}
                        {paused && !gameOver ? <p className={styles.status}>Pauza</p> : null}
                        <div className={styles.actions}>
                            <button type="button" onClick={() => this.setState(state => ({paused: !state.paused}))} disabled={gameOver}>{paused ? 'Wznów' : 'Pauza'}</button>
                            <button type="button" onClick={this.resetGame}>Nowa gra</button>
                        </div>
                    </section>
                )}
            </div>
        );
    }
}

export default PingwinSnake;
