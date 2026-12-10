'use strict';

function pictureReplaySeek(index) {
  if (index == null || index < 0) return;
  stopPlay();
  stepIndex = index;
  renderStep();
}

function pictureReplayButton(label, target, selected = false) {
  return '<button type="button" data-replay-step="' + (target ?? '') + '"' +
    (target == null || target < 0 ? ' disabled' : '') +
    (selected ? ' aria-current="step"' : '') + '>' + label + '</button>';
}

function pictureReplayBind(host, examples) {
  host.querySelectorAll('[data-replay-step]').forEach(button => {
    button.onclick = () => pictureReplaySeek(Number(button.dataset.replayStep));
  });
  host.querySelectorAll('[data-replay-example]').forEach(button => {
    button.onclick = () => {
      examples[Number(button.dataset.replayExample)]();
      runViz();
    };
  });
}

function pictureReplayExamples(labels) {
  return '<nav class="replay-controls replay-examples">' + labels.map((label, i) =>
    '<button type="button" data-replay-example="' + i + '">' + label + '</button>').join('') + '</nav>';
}
