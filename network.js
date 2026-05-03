
class NeuralNetwork{
    constructor(neoronCounts) {
        this.levels = [];
        for (let i = 0; i < neoronCounts.length - 1; i++) {
            this.levels[i] = new Level(neoronCounts[i], neoronCounts[i + 1]);
        }
    }

    static feedForward(givenInputs, network) {
        let outputs = Level.feedForward(
            givenInputs, network.levels[0]);
        for (let i = 1; i < network.levels.length; i++) {
            outputs = Level.feedForward(
                outputs, network.levels[i]);
        }
        return outputs;
    }

    static mutate(network, amount = 1) {
        network.levels.forEach(level => {
            for (let i = 0; i < level.biases.length; i++) {
                level.biases[i]=lerp(
                    level.biases[i], 
                    Math.random() * 2 - 1, 
                    amount
                )
            }

             for (let i = 0; i < level.weights.length; i++) {
                for (let j = 0; j < level.weights[i].length; j++) {
                    level.weights[i][j] = lerp(
                        level.weights[i][j], 
                        Math.random() * 2 - 1, 
                        amount
                    );
                }
            }
           
        })
    }
}

class Level{
    constructor(inputCount, outputCount) {
        this.input = new Array(inputCount);
        this.output = new Array(outputCount);
        this.biases = new Array(outputCount)

        this.weights = [];
        for (let i = 0; i < inputCount; i++) {
            this.weights[i] = new Array(outputCount)
        }

        Level.#randomize(this);

    }

    static #randomize(level) {
        for (let i = 0; i < level.input.length; i++) {
            for (let j = 0; j < level.output.length; j++) {
                level.weights[i][j] = Math.random() * 2 - 1; // Random weight between -1 and 1
            }
        }

        for (let j = 0; j < level.output.length; j++) {
            level.biases[j] = Math.random() * 2 - 1; // Random bias between -1 and 1
        }
    }

    static feedForward(givenInputs, level) {
        for (let i = 0; i < level.output.length; i++) {
            let sum = 0;
            for (let j = 0; j < level.input.length; j++) {
                sum += givenInputs[j] * level.weights[j][i];
            }

            if(sum>level.biases[i]){
                level.output[i] = 1; // Activation function (e.g., step function)
            } else{
                level.output[i] = 0; // Activation function (e.g., step function)
            }
        }

        return level.output;
    }

}

