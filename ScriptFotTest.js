// Инициализация jsPsych 
var jsPsych = initJsPsych({});

// 1. Четыре условия: свой вопрос и свой правильный ответ
var conditions = [
  {
    name: 'X1Y1',
    image: 'img/s000_X1Y1.png',
    question: 'В какой области расположено поле ввода имени?',
    correct: 'C'
  },
  {
    name: 'X1Y2',
    image: 'img/s005_X1Y2.png',
    question: 'В какой области расположено поле поиска?',
    correct: 'A'
  },
  {
    name: 'X2Y1',
    image: 'img/s010_X2Y1.png',
    question: 'В какой области расположено поле поиска настроек?',
    correct: 'B'
  },
  {
    name: 'X2Y2',
    image: 'img/s015_X2Y2.png',
    question: 'В какой области расположен элемент сортировки по дате?',
    correct: 'C'
  }
];

// 2. Приветственное окно
var welcome = {
  type: jsPsychHtmlButtonResponse,
  stimulus: `
    <h2>Тестирование интерфейсов</h2>
    <p>Вам будут показаны четыре изображения интерфейсов. Под каждым изображением четыре кнопки: A, B, C, D.</p>
    <p>Для каждого изображения нужно ответить на вопрос - в какой области расположен указанный элемент.</p>
    <p><b>Время засекается с момента открытия изображения до нажатия кнопки ответа.</b></p>
    <p>После каждого задания вас попросят оценить удовлетворённость интерфейсом по шкале от 1 до 5.</p>
    <p>Нажмите «Начать», когда будете готовы.</p>
  `,
  choices: ['Начать']
};

// 3. Предзагрузка изображений
var preload = {
  type: jsPsychPreload,
  images: conditions.map(function(c) { return c.image; })
};

// 4. Временная шкала
var timeline = [welcome, preload];

// 5. Для каждого условия проба с вопросом и кнопками A/B/C/D
conditions.forEach(function(cond) {
  timeline.push({
    type: jsPsychImageButtonResponse,
    stimulus: cond.image,
    stimulus_height: 620,
    choices: ['A', 'B', 'C', 'D'],
    prompt: "<p>" + cond.question + "</p>",
    data: { condition: cond.name, measure: 'search' },
    on_finish: function(data) {
      var resp = data.response;
      var idx = null;

      if (typeof resp === 'number') {
        idx = resp;
      } else if (resp && typeof resp === 'object') {
        var key = Object.keys(resp)[0];
        idx = resp[key];
      }
      var letters = ['A', 'B', 'C', 'D'];
      var letter = (idx !== null && idx !== undefined && idx >= 0 && idx < letters.length)
        ? letters[idx]
        : null;

    data.response_text = letter;
    data.correct = (letter === cond.correct);
    data.expected = cond.correct;
    }
  });

  // 6. Шкала удовлетворённости после пробы
  timeline.push({
    type: jsPsychSurveyLikert,
    questions: [
      {
        prompt: "Вы удовлетворены этим интерфейсом?",
        labels: ["1 - вообще нет", "2", "3", "4", "5 - очень"],
        required: true
      }
    ],
    data: { condition: cond.name, measure: 'satisfaction' }
  });
});

// 7. Прощальное окно с результатами
var goodbye = {
  type: jsPsychHtmlButtonResponse,
  stimulus: function() {
    var trials = jsPsych.data.get().filter({ measure: 'search' }).values();
    var total = trials.length;
    var correct = trials.filter(function(t) { return t.correct === true; }).length;
    var avgRt = total > 0
      ? trials.reduce(function(s, t) { return s + t.rt; }, 0) / total
      : 0;

    var rows = trials.map(function(t) {
      return '<tr><td>' + t.condition + '</td><td>' + t.response_text +
             '</td><td>' + (t.correct ? 'верно' : 'неверно') +
             '</td><td>' + Math.round(t.rt) + ' мс</td></tr>';
    }).join('');

    return `
      <h2>Эксперимент завершён</h2>
      <p>Правильных ответов: <b>${correct} из ${total}</b></p>
      <p>Среднее время реакции: <b>${Math.round(avgRt)} мс</b></p>
      <table border="1" cellpadding="6" style="margin:0 auto; border-collapse:collapse;">
        <tr><th>Условие</th><th>Ответ</th><th>Результат</th><th>Время</th></tr>
        ${rows}
      </table>
    `;
  },
  choices: ['Закрыть']
};

timeline.push(goodbye);

// 8. Запуск эксперимента
jsPsych.run(timeline);
