function generateDummyCars(N, options = {}) {
    const defaults = {
        minSpacing: 100,
        maxSpacing: 300,
        startDistance: -100,
        roadLength: 2000,
        speedVariation: true,
        laneDistribution: 'balanced',
        minSpeed: 1,
        maxSpeed: 4,
        avoidOverlap: true
    };
    
    const config = { ...defaults, ...options };
    const cars = [];
    const occupiedPositions = [];
    
    // Calculate lane probabilities based on distribution type
    const laneProbabilities = getLaneProbabilities(config.laneDistribution);
    
    // Generate positions along the road
    const positions = generatePositions(N, config);
    
    for (let i = 0; i < N && i < positions.length; i++) {
        const position = positions[i];
        const lane = selectLane(laneProbabilities);
        const laneCenter = road.getLaneCenter(lane);
        
        // Check for overlap if enabled
        if (config.avoidOverlap && hasOverlap(laneCenter, position, occupiedPositions, config.minSpacing)) {
            continue; // Skip this car to avoid overlap
        }
        
        // Generate speed with variation
        let speed = config.minSpeed;
        if (config.speedVariation) {
            speed = config.minSpeed + Math.random() * (config.maxSpeed - config.minSpeed);
        }
        
        const car = new Car(laneCenter, position, 25, 50, 'DUMMY', speed);
        cars.push(car);
        
        // Track occupied positions
        occupiedPositions.push({
            x: laneCenter,
            y: position,
            width: 25,
            height: 50
        });
    }
    
    // Sort cars by y position for better rendering
    cars.sort((a, b) => a.y - b.y);
    
    console.log(`Generated ${cars.length} dummy cars out of ${N} requested`);
    return cars;
}

/**
 * Generate positions along the road with better spacing
 */
function generatePositions(N, config) {
    const positions = [];
    const totalDistance = Math.abs(config.roadLength);
    const segments = Math.floor(totalDistance / config.maxSpacing);
    
    for (let i = 0; i < segments && positions.length < N; i++) {
        // Create clusters of cars with gaps between them
        const clusterSize = Math.min(Math.floor(Math.random() * 4) + 1, N - positions.length);
        const clusterStart = config.startDistance - (i * config.maxSpacing);
        
        for (let j = 0; j < clusterSize; j++) {
            const spacing = config.minSpacing + Math.random() * (config.maxSpacing - config.minSpacing);
            const position = clusterStart - (j * spacing);
            positions.push(position);
        }
        
        // Add a larger gap between clusters
        i += Math.floor(Math.random() * 3) + 1;
    }
    
    // Fill remaining slots with random positions if needed
    while (positions.length < N) {
        const position = config.startDistance - Math.random() * config.roadLength;
        positions.push(position);
    }
    
    return positions.slice(0, N);
}

/**
 * Get lane selection probabilities based on distribution type
 */
function getLaneProbabilities(distribution) {
    switch (distribution) {
        case 'balanced':
            return [0.33, 0.33, 0.34]; // Equal distribution
        case 'center-heavy':
            return [0.2, 0.6, 0.2];    // More cars in center lane
        case 'outer-heavy':
            return [0.4, 0.2, 0.4];    // More cars in outer lanes
        case 'random':
        default:
            return [0.33, 0.33, 0.34];
    }
}

/**
 * Select a lane based on probabilities
 */
function selectLane(probabilities) {
    const random = Math.random();
    let cumulative = 0;
    
    for (let i = 0; i < probabilities.length; i++) {
        cumulative += probabilities[i];
        if (random <= cumulative) {
            return i;
        }
    }
    
    return probabilities.length - 1; // Fallback to last lane
}

/**
 * Check if a position would overlap with existing cars
 */
function hasOverlap(x, y, occupiedPositions, minSpacing) {
    return occupiedPositions.some(pos => {
        const dx = Math.abs(pos.x - x);
        const dy = Math.abs(pos.y - y);
        return dx < pos.width && dy < minSpacing;
    });
}
