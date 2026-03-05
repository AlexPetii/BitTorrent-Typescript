export class PieceManager {
  private next = 0;
  constructor(private total: number) {}

  nextPiece(): number | null {
    return this.next < this.total ? this.next++ : null;
  }
}
