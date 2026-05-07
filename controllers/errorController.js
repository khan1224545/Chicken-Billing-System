exports.notFound = (req, res) => {
  res.status(404).render('404');
};

exports.serverError = (err, req, res, next) => {
  console.error(err);
  res.status(500).render('500');
};
