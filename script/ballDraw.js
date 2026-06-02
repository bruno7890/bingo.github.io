function BallDraw() {
    this.ballDrawnNumber = [];
    this.ballDrawnLetter = [];

    this.drawBall = () => {
        if (this.ballDrawnNumber.length >= 75) {
            return false;
        }

        let ballNumber;
        do {
            ballNumber = 1 + Math.floor(Math.random() * 75);
        } while (this.ballDrawnNumber.includes(ballNumber));

        let ballLetter;
        if (ballNumber <= 15) ballLetter = "B";
        else if (ballNumber <= 30) ballLetter = "I";
        else if (ballNumber <= 45) ballLetter = "N";
        else if (ballNumber <= 60) ballLetter = "G";
        else ballLetter = "O";

        this.ballDrawnLetter.push(ballLetter);
        this.ballDrawnNumber.push(ballNumber);
        return true;
    }
}
