/**
 * Handles keyboard and mouse input mapped to logical canvas coordinates.
 */
export class InputManager {
  constructor(canvas, logicalWidth, logicalHeight) {
    this.canvas = canvas;
    this.logicalWidth = logicalWidth;
    this.logicalHeight = logicalHeight;

    this.keys = new Set();
    this.justPressedKeys = new Set();

    this.mouse = {
      x: logicalWidth * 0.5,
      y: logicalHeight * 0.5,
      isDown: false,
      justClicked: false,
      inside: false
    };

    this._onKeyDown = this._handleKeyDown.bind(this);
    this._onKeyUp = this._handleKeyUp.bind(this);
    this._onMouseMove = this._handleMouseMove.bind(this);
    this._onMouseDown = this._handleMouseDown.bind(this);
    this._onMouseUp = this._handleMouseUp.bind(this);
    this._onMouseLeave = this._handleMouseLeave.bind(this);

    window.addEventListener('keydown', this._onKeyDown);
    window.addEventListener('keyup', this._onKeyUp);
    this.canvas.addEventListener('mousemove', this._onMouseMove);
    this.canvas.addEventListener('mousedown', this._onMouseDown);
    window.addEventListener('mouseup', this._onMouseUp);
    this.canvas.addEventListener('mouseleave', this._onMouseLeave);
  }

  _handleKeyDown(event) {
    if (!this.keys.has(event.code)) {
      this.justPressedKeys.add(event.code);
    }
    this.keys.add(event.code);
  }

  _handleKeyUp(event) {
    this.keys.delete(event.code);
  }

  _updateMousePosition(event) {
    const rect = this.canvas.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const scaleX = this.logicalWidth / rect.width;
    const scaleY = this.logicalHeight / rect.height;

    this.mouse.x = Math.max(0, Math.min(this.logicalWidth, (event.clientX - rect.left) * scaleX));
    this.mouse.y = Math.max(0, Math.min(this.logicalHeight, (event.clientY - rect.top) * scaleY));
    this.mouse.inside = true;
  }

  _handleMouseMove(event) {
    this._updateMousePosition(event);
  }

  _handleMouseDown(event) {
    if (event.button === 0) {
      this._updateMousePosition(event);
      this.mouse.isDown = true;
      this.mouse.justClicked = true;
    }
  }

  _handleMouseUp(event) {
    if (event.button === 0) {
      this.mouse.isDown = false;
    }
  }

  _handleMouseLeave() {
    this.mouse.inside = false;
  }

  isKeyDown(code) {
    return this.keys.has(code);
  }

  wasKeyPressed(code) {
    return this.justPressedKeys.has(code);
  }

  endFrame() {
    this.justPressedKeys.clear();
    this.mouse.justClicked = false;
  }

  destroy() {
    window.removeEventListener('keydown', this._onKeyDown);
    window.removeEventListener('keyup', this._onKeyUp);
    this.canvas.removeEventListener('mousemove', this._onMouseMove);
    this.canvas.removeEventListener('mousedown', this._onMouseDown);
    window.removeEventListener('mouseup', this._onMouseUp);
    this.canvas.removeEventListener('mouseleave', this._onMouseLeave);
    this.keys.clear();
    this.justPressedKeys.clear();
  }
}
