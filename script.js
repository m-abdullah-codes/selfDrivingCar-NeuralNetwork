const carCanvas = document.getElementById('carCanvas');
carCanvas.width = 200;
const networkCanvas = document.getElementById('networkCanvas');
networkCanvas.width = 300;

const carCtx = carCanvas.getContext('2d');
const networkCtx = networkCanvas.getContext('2d');

const road = new Road(carCanvas.width / 2, carCanvas.width * 0.9);

// Enhanced tracking variables
let generationCount = 0;
let bestCarsCrossed = 0;
let currentGenerationStartTime = Date.now();
let lastProgressTime = Date.now();
let progressThreshold = 5000; // 5 seconds without progress triggers refresh
let crawlingThreshold = 2; // If speed drops below this for too long, consider it crawling
let bestEverCarsCrossed = parseInt(localStorage.getItem('bestEverCarsCrossed')) || 0;

N = 100;
const cars = generateCars(N);
let bestCar = cars[0];

// Load best brain if available
if(localStorage.getItem('bestBrain')) {
    for (let i = 0; i < cars.length; i++) {
        cars[i].brain = JSON.parse(localStorage.getItem('bestBrain'));
        if(i != 0) {
            NeuralNetwork.mutate(cars[i].brain, 0.1);
        }
    }
}

const traffic = [
    // Close proximity scenarios - testing immediate reaction
    new Car(road.getLaneCenter(1), 50, 25, 50, 'DUMMY', 2),
    new Car(road.getLaneCenter(2), 75, 25, 50, 'DUMMY', 2),
    new Car(road.getLaneCenter(0), 100, 25, 50, 'DUMMY', 2),
    
    // Staggered formation - testing weaving decisions
    new Car(road.getLaneCenter(1), 150, 25, 50, 'DUMMY', 2),
    new Car(road.getLaneCenter(0), 250, 25, 50, 'DUMMY', 2),
    // new Car(road.getLaneCenter(1), 300, 25, 50, 'DUMMY', 2),
    
    // Dense cluster - testing patience and timing
    new Car(road.getLaneCenter(2), 350, 25, 50, 'DUMMY', 2),
    new Car(road.getLaneCenter(1), 450, 25, 50, 'DUMMY', 2),
    
    // Close proximity scenarios - testing immediate reaction
    new Car(road.getLaneCenter(1), -50, 25, 50, 'DUMMY', 2),
    new Car(road.getLaneCenter(2), -75, 25, 50, 'DUMMY', 2),
    new Car(road.getLaneCenter(0), -100, 25, 50, 'DUMMY', 2),
    
    // Staggered formation - testing weaving decisions
    new Car(road.getLaneCenter(0), -200, 25, 50, 'DUMMY', 2),
    new Car(road.getLaneCenter(2), -250, 25, 50, 'DUMMY', 2),
    new Car(road.getLaneCenter(1), -300, 25, 50, 'DUMMY', 2),
    
    // Dense cluster - testing patience and timing
    new Car(road.getLaneCenter(1), -400, 25, 50, 'DUMMY', 2),
    new Car(road.getLaneCenter(1), -450, 25, 50, 'DUMMY', 2),
    new Car(road.getLaneCenter(1), -500, 25, 50, 'DUMMY', 2),
    
    // Side-by-side blocking - forcing lane change decisions
    new Car(road.getLaneCenter(0), -600, 25, 50, 'DUMMY', 2),
    new Car(road.getLaneCenter(1), -690, 25, 50, 'DUMMY', 2),
    new Car(road.getLaneCenter(2), -650, 25, 50, 'DUMMY', 2),
    
    // Sparse long-distance - testing sustained navigation
    new Car(road.getLaneCenter(2), -800, 25, 50, 'DUMMY', 2),
    new Car(road.getLaneCenter(0), -950, 25, 50, 'DUMMY', 2),
    new Car(road.getLaneCenter(1), -1100, 25, 50, 'DUMMY', 2),
    
    // Alternating pattern - rhythmic obstacle course
    new Car(road.getLaneCenter(0), -1300, 25, 50, 'DUMMY', 2),
    new Car(road.getLaneCenter(2), -1400, 25, 50, 'DUMMY', 2),
    new Car(road.getLaneCenter(0), -1500, 25, 50, 'DUMMY', 2),
    new Car(road.getLaneCenter(2), -1600, 25, 50, 'DUMMY', 2),
    
    // Triple barrier - all lanes blocked with gaps
    new Car(road.getLaneCenter(0), -1800, 25, 50, 'DUMMY', 2),
    new Car(road.getLaneCenter(1), -1850, 25, 50, 'DUMMY', 2),
    new Car(road.getLaneCenter(2), -1900, 25, 50, 'DUMMY', 2),
    
    // Recovery zone - sparse for regrouping
    new Car(road.getLaneCenter(1), -2100, 25, 50, 'DUMMY', 2),
    new Car(road.getLaneCenter(0), -2300, 25, 50, 'DUMMY', 2),
    
    // Narrow squeeze - testing precision
    new Car(road.getLaneCenter(0), -2500, 25, 50, 'DUMMY', 2),
    new Car(road.getLaneCenter(2), -2500, 25, 50, 'DUMMY', 2),
    new Car(road.getLaneCenter(0), -2600, 25, 50, 'DUMMY', 2),
    new Car(road.getLaneCenter(2), -2600, 25, 50, 'DUMMY', 2),
    
    // Speed variation challenge - different gaps
    new Car(road.getLaneCenter(1), -2800, 25, 50, 'DUMMY', 2),
    new Car(road.getLaneCenter(1), -2820, 25, 50, 'DUMMY', 2),
    new Car(road.getLaneCenter(0), -2900, 25, 50, 'DUMMY', 2),
    new Car(road.getLaneCenter(2), -3000, 25, 50, 'DUMMY', 2),
    
    // Final gauntlet - complex multi-lane scenario
    new Car(road.getLaneCenter(0), -3200, 25, 50, 'DUMMY', 2),
    new Car(road.getLaneCenter(1), -3230, 25, 50, 'DUMMY', 2),
    new Car(road.getLaneCenter(2), -3260, 25, 50, 'DUMMY', 2),
    new Car(road.getLaneCenter(1), -3350, 25, 50, 'DUMMY', 2),
    new Car(road.getLaneCenter(0), -3400, 25, 50, 'DUMMY', 2),
    new Car(road.getLaneCenter(2), -3450, 25, 50, 'DUMMY', 2),
    
    // Endurance test - sustained challenge
    new Car(road.getLaneCenter(1), -3600, 25, 50, 'DUMMY', 2),
    new Car(road.getLaneCenter(0), -3700, 25, 50, 'DUMMY', 2),
    new Car(road.getLaneCenter(2), -3800, 25, 50, 'DUMMY', 2),
    new Car(road.getLaneCenter(1), -3900, 25, 50, 'DUMMY', 2),
    new Car(road.getLaneCenter(0), -4000, 25, 50, 'DUMMY', 2),
    new Car(road.getLaneCenter(2), -4100, 25, 50, 'DUMMY', 2),
    
    // Advanced patterns - testing learned behaviors
    new Car(road.getLaneCenter(0), -4300, 25, 50, 'DUMMY', 2),
    new Car(road.getLaneCenter(0), -4320, 25, 50, 'DUMMY', 2),
    new Car(road.getLaneCenter(2), -4340, 25, 50, 'DUMMY', 2),
    new Car(road.getLaneCenter(2), -4360, 25, 50, 'DUMMY', 2),
    new Car(road.getLaneCenter(1), -4500, 25, 50, 'DUMMY', 2),
    
    // Final sparse section - testing completion behavior
    new Car(road.getLaneCenter(1), -4800, 25, 50, 'DUMMY', 2),
    new Car(road.getLaneCenter(0), -5000, 25, 50, 'DUMMY', 2),
    new Car(road.getLaneCenter(2), -5200, 25, 50, 'DUMMY', 2)
];

// Initialize car tracking
initializeCarTracking();

animate();

function countCarsCrossed(car, trafficCars) {
    let crossedCount = 0;
    
    // Count how many traffic cars are behind this car (have higher y values)
    for (let i = 0; i < trafficCars.length; i++) {
        if (trafficCars[i].y > car.y) {
            crossedCount++;
        }
    }
    
    return crossedCount;
}

function initializeCarTracking() {
    // Initialize tracking properties for each car
    for (let i = 0; i < cars.length; i++) {
        cars[i].carsCrossed = 0;
        cars[i].maxCarsCrossed = 0;
        cars[i].lastY = cars[i].y;
        cars[i].stuckTime = 0;
        cars[i].crawlingTime = 0;
        cars[i].lastSpeedCheck = Date.now();
    }
}

function updateCarTracking() {
    let bestCurrentCrossed = 0;
    let allCarsDead = true;
    let allCarsStuck = true;
    let bestCurrentCar = null;
    
    const currentTime = Date.now();
    
    for (let i = 0; i < cars.length; i++) {
        const car = cars[i];
        
        if (!car.damaged) {
            allCarsDead = false;
            
            // Count cars crossed
            car.carsCrossed = countCarsCrossed(car, traffic);
            car.maxCarsCrossed = Math.max(car.maxCarsCrossed, car.carsCrossed);
            
            // Check if car is making progress
            const progressMade = car.lastY - car.y; // Negative y is forward progress
            if (progressMade > 1) { // Made significant progress
                car.stuckTime = 0;
                car.crawlingTime = 0;
                allCarsStuck = false;
                lastProgressTime = currentTime;
            } else {
                car.stuckTime += 16; // Assuming ~60fps, add frame time
                
                // Check if car is crawling (very slow speed)
                if (Math.abs(car.speed) < crawlingThreshold) {
                    car.crawlingTime += 16;
                } else {
                    car.crawlingTime = 0;
                }
            }
            
            car.lastY = car.y;
            
            // Track best performing car
            if (car.carsCrossed > bestCurrentCrossed) {
                bestCurrentCrossed = car.carsCrossed;
                bestCurrentCar = car;
            }
        }
    }
    
    // Update global best
    if (bestCurrentCrossed > bestCarsCrossed) {
        bestCarsCrossed = bestCurrentCrossed;
        console.log(`New best: ${bestCarsCrossed} cars crossed!`);
        
        // Save if this is the best ever
        if (bestCarsCrossed > bestEverCarsCrossed) {
            bestEverCarsCrossed = bestCarsCrossed;
            localStorage.setItem('bestEverCarsCrossed', bestEverCarsCrossed.toString());
            
            // Save the brain of this exceptional performer
            if (bestCurrentCar && bestCurrentCar.brain) {
                localStorage.setItem('bestBrain', JSON.stringify(bestCurrentCar.brain));
                console.log(`New record saved: ${bestEverCarsCrossed} cars crossed!`);
            }
        }
    }
    
    return { allCarsDead, allCarsStuck, bestCurrentCrossed };
}

function shouldRefresh() {
    const currentTime = Date.now();
    const generationTime = currentTime - currentGenerationStartTime;
    const timeSinceProgress = currentTime - lastProgressTime;
    
    const { allCarsDead, allCarsStuck, bestCurrentCrossed } = updateCarTracking();
    
    // Refresh conditions:
    // 1. All cars are dead
    // 2. No progress for too long
    // 3. All cars are stuck/crawling for extended period
    // 4. Generation has run for too long without improvement
    
    if (allCarsDead) {
        console.log('All cars crashed - refreshing');
        return true;
    }
    
    if (timeSinceProgress > progressThreshold) {
        console.log('No progress for too long - refreshing');
        return true;
    }
    
    if (allCarsStuck && generationTime > 3000) { // 3 seconds of all cars being stuck
        console.log('All cars stuck - refreshing');
        return true;
    }
    
    // Check if cars are just crawling behind traffic
    let crawlingCount = 0;
    for (let car of cars) {
        if (!car.damaged && car.crawlingTime > 2000) { // 2 seconds of crawling
            crawlingCount++;
        }
    }
    
    if (crawlingCount > cars.length * 0.8) { // 80% of cars are crawling
        console.log('Too many cars crawling behind traffic - refreshing');
        return true;
    }
    
    return false;
}

function refreshGeneration() {
    generationCount++;
    currentGenerationStartTime = Date.now();
    lastProgressTime = Date.now();
    
    console.log(`Starting generation ${generationCount}`);
    console.log(`Best this session: ${bestCarsCrossed} cars`);
    console.log(`Best ever: ${bestEverCarsCrossed} cars`);
    
    // Reset traffic positions (optional - keeps the challenge consistent)
    // You might want to randomize traffic positions here for variety
    
    location.reload(); // Refresh the page to restart
}

function save() {
    if (bestCar && bestCar.brain) {
        localStorage.setItem('bestBrain', JSON.stringify(bestCar.brain));
        console.log(`Brain saved! Best performance: ${bestCarsCrossed} cars crossed`);
    }
}

function discard() {
    localStorage.removeItem('bestBrain');
    localStorage.removeItem('bestEverCarsCrossed');
    console.log('All saved data discarded');
}

function generateCars(N) {
    const cars = [];
    for (let i = 0; i < N; i++) {
        cars.push(
            new Car(road.getLaneCenter(1), 650, 25, 50, 'AI', 3)
        );
    }
    return cars;
}

function animate(time) {
    // Update traffic
    for (let i = 0; i < traffic.length; i++) {
        traffic[i].update(road.borders, []);
    }
    
    // Update AI cars
    for (let i = 0; i < cars.length; i++) {
        cars[i].update(road.borders, traffic);
    }

    // Check if we should refresh
    if (shouldRefresh()) {
        refreshGeneration();
        return; // Stop animation as page will reload
    }

    // Find best car (furthest ahead)
    bestCar = cars.find(
        c => c.y == Math.min(...cars.map(c => c.y))
    );
    
    // Update canvas dimensions
    carCanvas.height = window.innerHeight; 
    networkCanvas.height = window.innerHeight; 

    // Draw car canvas
    carCtx.save();
    carCtx.translate(0, -bestCar.y + carCanvas.height * 0.7);

    road.draw(carCtx);
    
    // Draw traffic
    for (let i = 0; i < traffic.length; i++) {
        traffic[i].draw(carCtx);
    }

    // Draw AI cars with transparency
    carCtx.globalAlpha = 0.2;
    for (let i = 0; i < cars.length; i++) {
        cars[i].draw(carCtx);
    }
    
    // Draw best car prominently
    carCtx.globalAlpha = 1;
    bestCar.draw(carCtx, true);

    carCtx.restore(); 

    // Draw neural network
    networkCtx.lineDashOffset = -time/50;
    Visualizer.drawNetwork(networkCtx, bestCar.brain);
    
    // Display stats on screen
    displayStats();
    
    requestAnimationFrame(animate);
}

function displayStats() {
    // Create or update stats display
    let statsDiv = document.getElementById('stats');
    if (!statsDiv) {
        statsDiv = document.createElement('div');
        statsDiv.id = 'stats';
        statsDiv.style.position = 'absolute';
        statsDiv.style.top = '10px';
        statsDiv.style.left = '10px';
        statsDiv.style.color = 'white';
        statsDiv.style.fontSize = '16px';
        statsDiv.style.fontFamily = 'Arial, sans-serif';
        statsDiv.style.backgroundColor = 'rgba(0,0,0,0.7)';
        statsDiv.style.padding = '10px';
        statsDiv.style.borderRadius = '5px';
        statsDiv.style.zIndex = '1000';
        document.body.appendChild(statsDiv);
    }
    
    const aliveCars = cars.filter(car => !car.damaged).length;
    const currentBest = bestCar ? countCarsCrossed(bestCar, traffic) : 0;
    
    statsDiv.innerHTML = `
        <div>Generation: ${generationCount}</div>
        <div>Cars Alive: ${aliveCars}/${cars.length}</div>
        <div>Current Best: ${currentBest} cars crossed</div>
        <div>Session Best: ${bestCarsCrossed} cars crossed</div>
        <div>All-Time Best: ${bestEverCarsCrossed} cars crossed</div>
        <div>Best Car Speed: ${bestCar ? Math.abs(bestCar.speed).toFixed(1) : 0}</div>
    `;
}