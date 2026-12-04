export class ApiReader {
  data: string[][] = [];

  constructor(public url: string) {}

  async read(): Promise<void> {
    const response = await fetch(this.url);

    if (!response.ok) {
      throw new Error(`HTTP error: ${response.status}`);
    }

    this.data = await response.json();
  }
}
