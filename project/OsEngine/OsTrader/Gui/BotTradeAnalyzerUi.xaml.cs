/*
 * Your rights to use code governed by this license https://github.com/AlexWan/OsEngine/blob/master/LICENSE
 * Ваши права на использование кода регулируются данной лицензией http://o-s-a.net/doc/license_simple_engine.pdf
*/

using System;
using System.Collections.Generic;
using System.Globalization;
using System.Windows;
using System.Windows.Controls;
using System.Windows.Forms;
using System.Windows.Forms.DataVisualization.Charting;
using System.Windows.Media;
using OsEngine.Charts.CandleChart;
using OsEngine.Entity;
using OsEngine.Journal.Internal;
using OsEngine.Language;
using OsEngine.Layout;
using OsEngine.OsTrader.Panels;
using OsEngine.OsTrader.Panels.Tab;
using Color = System.Drawing.Color;
using Chart = System.Windows.Forms.DataVisualization.Charting.Chart;
using ChartArea = System.Windows.Forms.DataVisualization.Charting.ChartArea;
using Series = System.Windows.Forms.DataVisualization.Charting.Series;

namespace OsEngine.OsTrader.Gui
{
    public partial class BotTradeAnalyzerUi
    {
        #region Constructor

        /// <summary>
        /// Constructor from RobotUi - shows all bots in selector
        /// </summary>
        public BotTradeAnalyzerUi(OsTraderMaster master)
        {
            InitializeComponent();
            OsEngine.Layout.StickyBorders.Listen(this);

            _master = master;
            _currentCulture = OsLocalization.CurCulture;

            PopulateBotList();

            ComboBoxBotSelector.SelectionChanged += ComboBoxBotSelector_SelectionChanged;
            ComboBoxTabSelector.SelectionChanged += ComboBoxTabSelector_SelectionChanged;

            Closed += BotTradeAnalyzerUi_Closed;

            GlobalGUILayout.Listen(this, "botTradeAnalyzerUi");
        }

        /// <summary>
        /// Constructor from BotPanelChartUi - pre-selects one bot
        /// </summary>
        public BotTradeAnalyzerUi(BotPanel panel)
        {
            InitializeComponent();
            OsEngine.Layout.StickyBorders.Listen(this);

            _singlePanel = panel;
            _currentCulture = OsLocalization.CurCulture;

            ComboBoxBotSelector.Items.Add(panel.NameStrategyUniq);
            ComboBoxBotSelector.SelectedIndex = 0;
            ComboBoxBotSelector.IsEnabled = false;

            ComboBoxBotSelector.SelectionChanged += ComboBoxBotSelector_SelectionChanged;
            ComboBoxTabSelector.SelectionChanged += ComboBoxTabSelector_SelectionChanged;

            Closed += BotTradeAnalyzerUi_Closed;

            SelectBot(panel);

            GlobalGUILayout.Listen(this, "botTradeAnalyzerUi_" + panel.NameStrategyUniq);
        }

        private OsTraderMaster _master;
        private BotPanel _singlePanel;
        private BotPanel _selectedPanel;
        private BotTabSimple _selectedTab;

        private ChartCandleMaster _chartMaster;

        private DataGridView _gridStatistics;
        private Chart _chartEquity;
        private DataGridView _gridPositions;

        private CultureInfo _currentCulture;

        #endregion

        #region Window lifecycle

        private void BotTradeAnalyzerUi_Closed(object sender, EventArgs e)
        {
            try
            {
                Closed -= BotTradeAnalyzerUi_Closed;
                ComboBoxBotSelector.SelectionChanged -= ComboBoxBotSelector_SelectionChanged;
                ComboBoxTabSelector.SelectionChanged -= ComboBoxTabSelector_SelectionChanged;

                CleanUpChart();

                if (_chartEquity != null)
                {
                    _chartEquity.Series.Clear();
                    _chartEquity.ChartAreas.Clear();
                    _chartEquity = null;
                }

                if (_gridStatistics != null)
                {
                    _gridStatistics.Rows.Clear();
                    _gridStatistics = null;
                }

                if (_gridPositions != null)
                {
                    _gridPositions.Rows.Clear();
                    _gridPositions = null;
                }

                _master = null;
                _singlePanel = null;
                _selectedPanel = null;
                _selectedTab = null;
            }
            catch
            {
                // ignore
            }
        }

        #endregion

        #region Bot selection

        private void PopulateBotList()
        {
            if (_master == null || _master.PanelsArray == null)
            {
                return;
            }

            ComboBoxBotSelector.Items.Clear();

            for (int i = 0; i < _master.PanelsArray.Count; i++)
            {
                ComboBoxBotSelector.Items.Add(_master.PanelsArray[i].NameStrategyUniq);
            }

            if (ComboBoxBotSelector.Items.Count > 0)
            {
                ComboBoxBotSelector.SelectedIndex = 0;
            }
        }

        private void ComboBoxBotSelector_SelectionChanged(object sender, SelectionChangedEventArgs e)
        {
            try
            {
                if (ComboBoxBotSelector.SelectedIndex < 0)
                {
                    return;
                }

                string botName = ComboBoxBotSelector.SelectedItem.ToString();

                BotPanel panel = null;

                if (_singlePanel != null)
                {
                    panel = _singlePanel;
                }
                else if (_master != null && _master.PanelsArray != null)
                {
                    for (int i = 0; i < _master.PanelsArray.Count; i++)
                    {
                        if (_master.PanelsArray[i].NameStrategyUniq == botName)
                        {
                            panel = _master.PanelsArray[i];
                            break;
                        }
                    }
                }

                if (panel != null)
                {
                    SelectBot(panel);
                }
            }
            catch (Exception ex)
            {
                System.Windows.MessageBox.Show(ex.ToString());
            }
        }

        private void SelectBot(BotPanel panel)
        {
            _selectedPanel = panel;

            ComboBoxTabSelector.SelectionChanged -= ComboBoxTabSelector_SelectionChanged;
            ComboBoxTabSelector.Items.Clear();

            List<BotTabSimple> tabs = panel.TabsSimple;

            if (tabs != null && tabs.Count > 0)
            {
                for (int i = 0; i < tabs.Count; i++)
                {
                    string tabName = "Tab " + i;

                    if (tabs[i].Connector != null && !string.IsNullOrEmpty(tabs[i].Connector.SecurityName))
                    {
                        tabName += " (" + tabs[i].Connector.SecurityName + ")";
                    }

                    ComboBoxTabSelector.Items.Add(tabName);
                }

                ComboBoxTabSelector.SelectionChanged += ComboBoxTabSelector_SelectionChanged;
                ComboBoxTabSelector.SelectedIndex = 0;
            }
            else
            {
                ComboBoxTabSelector.SelectionChanged += ComboBoxTabSelector_SelectionChanged;
                ClearDisplay();
            }
        }

        private void ComboBoxTabSelector_SelectionChanged(object sender, SelectionChangedEventArgs e)
        {
            try
            {
                if (ComboBoxTabSelector.SelectedIndex < 0 || _selectedPanel == null)
                {
                    return;
                }

                List<BotTabSimple> tabs = _selectedPanel.TabsSimple;

                if (tabs == null || ComboBoxTabSelector.SelectedIndex >= tabs.Count)
                {
                    return;
                }

                _selectedTab = tabs[ComboBoxTabSelector.SelectedIndex];
                LoadAndDisplay();
            }
            catch (Exception ex)
            {
                System.Windows.MessageBox.Show(ex.ToString());
            }
        }

        private void ButtonRefresh_Click(object sender, RoutedEventArgs e)
        {
            try
            {
                if (_selectedTab != null)
                {
                    LoadAndDisplay();
                }
            }
            catch (Exception ex)
            {
                System.Windows.MessageBox.Show(ex.ToString());
            }
        }

        #endregion

        #region Data loading and display

        private void LoadAndDisplay()
        {
            if (_selectedTab == null)
            {
                ClearDisplay();
                return;
            }

            // Update connection info labels
            UpdateConnectionInfo();

            // Get data from tab
            List<Candle> candles = _selectedTab.CandlesAll;

            Journal.Journal journal = _selectedTab.GetJournal();

            List<Position> allPositions = null;
            List<Position> closedPositions = null;

            if (journal != null)
            {
                allPositions = journal.AllPosition;
                closedPositions = journal.CloseAllPositions;
            }

            // Display chart
            DisplayChart(candles, allPositions);

            // Display statistics
            if (closedPositions != null && closedPositions.Count > 0)
            {
                List<Position> longPositions = new List<Position>();
                List<Position> shortPositions = new List<Position>();

                for (int i = 0; i < closedPositions.Count; i++)
                {
                    if (closedPositions[i].Direction == Side.Buy)
                    {
                        longPositions.Add(closedPositions[i]);
                    }
                    else
                    {
                        shortPositions.Add(closedPositions[i]);
                    }
                }

                PaintStatTable(closedPositions, longPositions, shortPositions);
                PaintSummaryCards(closedPositions);
                PaintEquityCurve(closedPositions);
                PaintPositionsGrid(closedPositions);
            }
            else
            {
                ClearStatistics();
            }
        }

        private void UpdateConnectionInfo()
        {
            if (_selectedTab == null || _selectedTab.Connector == null)
            {
                LabelServerInfo.Content = "-";
                LabelSecurityInfo.Content = "-";
                LabelTimeFrameInfo.Content = "-";
                return;
            }

            var connector = _selectedTab.Connector;

            LabelServerInfo.Content = string.IsNullOrEmpty(connector.ServerFullName)
                ? connector.ServerType.ToString()
                : connector.ServerFullName;

            LabelSecurityInfo.Content = string.IsNullOrEmpty(connector.SecurityName)
                ? "-"
                : connector.SecurityName;

            LabelTimeFrameInfo.Content = connector.TimeFrame.ToString();
        }

        private void ClearDisplay()
        {
            LabelServerInfo.Content = "-";
            LabelSecurityInfo.Content = "-";
            LabelTimeFrameInfo.Content = "-";

            CleanUpChart();
            ClearStatistics();
        }

        private void ClearStatistics()
        {
            TextBlockNetProfit.Text = "-";
            TextBlockNetProfitPercent.Text = "-";
            TextBlockSharpe.Text = "-";
            TextBlockProfitFactor.Text = "-";
            TextBlockMaxDrawdown.Text = "-";
            TextBlockWinRate.Text = "-";
            TextBlockTotalTrades.Text = "-";
            TextBlockRecoveryFactor.Text = "-";

            TextBlockNetProfit.Foreground = new SolidColorBrush(Colors.White);
            TextBlockNetProfitPercent.Foreground = new SolidColorBrush(Colors.White);

            if (_gridStatistics != null)
            {
                for (int i = 0; i < 31; i++)
                {
                    _gridStatistics.Rows[i].Cells[1].Value = "";
                    _gridStatistics.Rows[i].Cells[2].Value = "";
                    _gridStatistics.Rows[i].Cells[3].Value = "";
                }
            }

            if (_chartEquity != null)
            {
                _chartEquity.Series.Clear();
            }

            if (_gridPositions != null)
            {
                _gridPositions.Rows.Clear();
            }
        }

        #endregion

        #region Chart

        private void DisplayChart(List<Candle> candles, List<Position> positions)
        {
            CleanUpChart();

            if (candles == null || candles.Count == 0)
            {
                return;
            }

            string chartName = "TradeAnalyzer_" + _selectedPanel.NameStrategyUniq;

            if (_selectedTab != null && _selectedTab.Connector != null)
            {
                chartName += "_" + _selectedTab.TabNum;
            }

            _chartMaster = new ChartCandleMaster(chartName, StartProgram.IsOsTrader);
            _chartMaster.StartPaint(GridChart, HostChart, RectChart);
            _chartMaster.StartPaintChartControlPanel(GridChartControlPanel);

            _chartMaster.SetCandles(candles);

            if (positions != null && positions.Count > 0)
            {
                _chartMaster.SetPosition(positions);
            }
        }

        private void CleanUpChart()
        {
            if (_chartMaster != null)
            {
                _chartMaster.StopPaint();
                _chartMaster = null;
            }
        }

        #endregion

        #region Statistics table

        private void CreateStatisticsGrid()
        {
            try
            {
                _gridStatistics = DataGridFactory.GetDataGridView(
                    DataGridViewSelectionMode.FullRowSelect,
                    DataGridViewAutoSizeRowsMode.None);

                _gridStatistics.AllowUserToResizeRows = false;

                DataGridViewTextBoxCell cell0 = new DataGridViewTextBoxCell();
                cell0.Style = _gridStatistics.DefaultCellStyle;

                HostStatistics.Child = _gridStatistics;
                HostStatistics.Child.Show();

                DataGridViewColumn column0 = new DataGridViewColumn();
                column0.CellTemplate = cell0;
                column0.HeaderText = @"";
                column0.ReadOnly = true;
                column0.Width = 200;
                _gridStatistics.Columns.Add(column0);

                DataGridViewColumn column1 = new DataGridViewColumn();
                column1.CellTemplate = cell0;
                column1.HeaderText = OsLocalization.Journal.GridColumn1;
                column1.ReadOnly = true;
                column1.AutoSizeMode = DataGridViewAutoSizeColumnMode.Fill;
                _gridStatistics.Columns.Add(column1);

                DataGridViewColumn column2 = new DataGridViewColumn();
                column2.CellTemplate = cell0;
                column2.HeaderText = OsLocalization.Journal.GridColumn2;
                column2.ReadOnly = true;
                column2.AutoSizeMode = DataGridViewAutoSizeColumnMode.Fill;
                _gridStatistics.Columns.Add(column2);

                DataGridViewColumn column3 = new DataGridViewColumn();
                column3.CellTemplate = cell0;
                column3.HeaderText = OsLocalization.Journal.GridColumn3;
                column3.ReadOnly = true;
                column3.AutoSizeMode = DataGridViewAutoSizeColumnMode.Fill;
                _gridStatistics.Columns.Add(column3);

                for (int i = 0; i < 31; i++)
                {
                    _gridStatistics.Rows.Add();
                }

                _gridStatistics.Rows[0].Cells[0].Value = OsLocalization.Journal.GridRow1;
                _gridStatistics.Rows[1].Cells[0].Value = OsLocalization.Journal.GridRow2;
                _gridStatistics.Rows[2].Cells[0].Value = OsLocalization.Journal.GridRow3;
                _gridStatistics.Rows[3].Cells[0].Value = OsLocalization.Journal.GridRow17;
                _gridStatistics.Rows[4].Cells[0].Value = OsLocalization.Journal.GridRow18;

                _gridStatistics.Rows[5].Cells[0].Value = OsLocalization.Journal.GridRow4;
                _gridStatistics.Rows[6].Cells[0].Value = OsLocalization.Journal.GridRow5;

                _gridStatistics.Rows[8].Cells[0].Value = OsLocalization.Journal.GridRow6;
                _gridStatistics.Rows[9].Cells[0].Value = OsLocalization.Journal.GridRow7;
                _gridStatistics.Rows[10].Cells[0].Value = OsLocalization.Journal.GridRow8;
                _gridStatistics.Rows[11].Cells[0].Value = OsLocalization.Journal.GridRow9;

                _gridStatistics.Rows[13].Cells[0].Value = OsLocalization.Journal.GridRow10;
                _gridStatistics.Rows[14].Cells[0].Value = OsLocalization.Journal.GridRow11;
                _gridStatistics.Rows[15].Cells[0].Value = OsLocalization.Journal.GridRow6;
                _gridStatistics.Rows[16].Cells[0].Value = OsLocalization.Journal.GridRow7;
                _gridStatistics.Rows[17].Cells[0].Value = OsLocalization.Journal.GridRow8;
                _gridStatistics.Rows[18].Cells[0].Value = OsLocalization.Journal.GridRow9;
                _gridStatistics.Rows[19].Cells[0].Value = OsLocalization.Journal.GridRow12;

                _gridStatistics.Rows[21].Cells[0].Value = OsLocalization.Journal.GridRow13;
                _gridStatistics.Rows[22].Cells[0].Value = OsLocalization.Journal.GridRow14;
                _gridStatistics.Rows[23].Cells[0].Value = OsLocalization.Journal.GridRow6;
                _gridStatistics.Rows[24].Cells[0].Value = OsLocalization.Journal.GridRow7;
                _gridStatistics.Rows[25].Cells[0].Value = OsLocalization.Journal.GridRow8;
                _gridStatistics.Rows[26].Cells[0].Value = OsLocalization.Journal.GridRow9;
                _gridStatistics.Rows[27].Cells[0].Value = OsLocalization.Journal.GridRow12;
                _gridStatistics.Rows[28].Cells[0].Value = "";
                _gridStatistics.Rows[29].Cells[0].Value = OsLocalization.Journal.GridRow15;
                _gridStatistics.Rows[30].Cells[0].Value = OsLocalization.Journal.GridRow16;
            }
            catch (Exception error)
            {
                System.Windows.MessageBox.Show(error.ToString());
            }
        }

        private void PaintStatTable(List<Position> positionsAll, List<Position> positionsLong, List<Position> positionsShort)
        {
            try
            {
                if (_gridStatistics == null)
                {
                    CreateStatisticsGrid();
                }

                List<string> positionsAllState = PositionStatisticGenerator.GetStatisticNew(positionsAll);
                List<string> positionsLongState = PositionStatisticGenerator.GetStatisticNew(positionsLong);
                List<string> positionsShortState = PositionStatisticGenerator.GetStatisticNew(positionsShort);

                if (positionsAllState == null)
                {
                    for (int i = 0; i < 31; i++)
                    {
                        _gridStatistics.Rows[i].Cells[1].Value = "";
                    }
                }
                if (positionsLongState == null)
                {
                    for (int i = 0; i < 31; i++)
                    {
                        _gridStatistics.Rows[i].Cells[2].Value = "";
                    }
                }
                if (positionsShortState == null)
                {
                    for (int i = 0; i < 31; i++)
                    {
                        _gridStatistics.Rows[i].Cells[3].Value = "";
                    }
                }
                if (positionsLongState != null)
                {
                    for (int i = 0; i < 31; i++)
                    {
                        _gridStatistics.Rows[i].Cells[2].Value = positionsLongState[i].ToString();
                    }
                }
                if (positionsShortState != null)
                {
                    for (int i = 0; i < 31; i++)
                    {
                        _gridStatistics.Rows[i].Cells[3].Value = positionsShortState[i].ToString();
                    }
                }
                if (positionsAllState != null)
                {
                    for (int i = 0; i < 31; i++)
                    {
                        _gridStatistics.Rows[i].Cells[1].Value = positionsAllState[i].ToString();
                    }
                }
            }
            catch (Exception error)
            {
                System.Windows.MessageBox.Show(error.ToString());
            }
        }

        #endregion

        #region Summary cards

        private void PaintSummaryCards(List<Position> closedPositions)
        {
            try
            {
                List<string> stats = PositionStatisticGenerator.GetStatisticNew(closedPositions);

                if (stats == null || stats.Count < 31)
                {
                    return;
                }

                // Index mapping from PositionStatisticGenerator.GetStatisticNew():
                // [0] = Net Profit absolute
                // [1] = Net Profit %
                // [2] = Position count
                // [3] = Average trade time
                // [4] = Sharpe ratio
                // [5] = Profit factor
                // [6] = Recovery factor
                // [13] = Winning trades count
                // [14] = Win rate %
                // [29] = Max Drawdown %

                TextBlockNetProfit.Text = stats[0];
                TextBlockNetProfitPercent.Text = stats[1];
                TextBlockSharpe.Text = stats[4];
                TextBlockProfitFactor.Text = stats[5];
                TextBlockRecoveryFactor.Text = stats[6];
                TextBlockMaxDrawdown.Text = stats[29];
                TextBlockWinRate.Text = stats[14];
                TextBlockTotalTrades.Text = stats[2];

                // Color net profit
                decimal netProfit = 0;
                try
                {
                    netProfit = Convert.ToDecimal(stats[0].Replace(",", CultureInfo.CurrentCulture.NumberFormat.NumberDecimalSeparator)
                        .Replace(".", CultureInfo.CurrentCulture.NumberFormat.NumberDecimalSeparator));
                }
                catch
                {
                    // ignore parse error
                }

                if (netProfit > 0)
                {
                    TextBlockNetProfit.Foreground = new SolidColorBrush(Colors.LimeGreen);
                    TextBlockNetProfitPercent.Foreground = new SolidColorBrush(Colors.LimeGreen);
                }
                else if (netProfit < 0)
                {
                    TextBlockNetProfit.Foreground = new SolidColorBrush(Colors.OrangeRed);
                    TextBlockNetProfitPercent.Foreground = new SolidColorBrush(Colors.OrangeRed);
                }
                else
                {
                    TextBlockNetProfit.Foreground = new SolidColorBrush(Colors.White);
                    TextBlockNetProfitPercent.Foreground = new SolidColorBrush(Colors.White);
                }
            }
            catch (Exception error)
            {
                System.Windows.MessageBox.Show(error.ToString());
            }
        }

        #endregion

        #region Equity chart

        private void CreateEquityChart()
        {
            try
            {
                _chartEquity = new Chart();
                HostMiniEquity.Child = _chartEquity;
                HostMiniEquity.Child.Show();

                _chartEquity.Series.Clear();
                _chartEquity.ChartAreas.Clear();
                _chartEquity.BackColor = Color.FromArgb(17, 18, 23);

                ChartArea areaLineProfit = new ChartArea("ChartAreaProfit");
                areaLineProfit.Position.Height = 70;
                areaLineProfit.Position.Width = 100;
                areaLineProfit.Position.Y = 0;
                areaLineProfit.CursorX.IsUserSelectionEnabled = true;
                areaLineProfit.CursorX.IsUserEnabled = true;

                _chartEquity.ChartAreas.Add(areaLineProfit);

                ChartArea areaLineProfitBar = new ChartArea("ChartAreaProfitBar");
                areaLineProfitBar.AlignWithChartArea = "ChartAreaProfit";
                areaLineProfitBar.Position.Height = 30;
                areaLineProfitBar.Position.Width = 100;
                areaLineProfitBar.Position.Y = 70;
                areaLineProfitBar.AxisX.Enabled = AxisEnabled.False;
                areaLineProfitBar.CursorX.IsUserEnabled = true;

                _chartEquity.ChartAreas.Add(areaLineProfitBar);

                for (int i = 0; i < _chartEquity.ChartAreas.Count; i++)
                {
                    _chartEquity.ChartAreas[i].BorderColor = Color.Black;
                    _chartEquity.ChartAreas[i].BackColor = Color.FromArgb(17, 18, 23);
                    _chartEquity.ChartAreas[i].CursorY.LineColor = Color.Gainsboro;
                    _chartEquity.ChartAreas[i].CursorX.LineColor = Color.Black;
                    _chartEquity.ChartAreas[i].AxisX.TitleForeColor = Color.Gainsboro;
                    _chartEquity.ChartAreas[i].AxisY.TitleForeColor = Color.Gainsboro;

                    foreach (var axe in _chartEquity.ChartAreas[i].Axes)
                    {
                        axe.LabelStyle.ForeColor = Color.Gainsboro;
                    }
                }
            }
            catch (Exception error)
            {
                System.Windows.MessageBox.Show(error.ToString());
            }
        }

        private void PaintEquityCurve(List<Position> positionsAll)
        {
            try
            {
                if (_chartEquity == null)
                {
                    CreateEquityChart();
                }

                _chartEquity.Series.Clear();

                if (positionsAll == null || positionsAll.Count == 0)
                {
                    return;
                }

                Series profit = new Series("SeriesProfit");
                profit.ChartType = SeriesChartType.Line;
                profit.Color = Color.White;
                profit.LabelForeColor = Color.White;
                profit.YAxisType = AxisType.Secondary;
                profit.ChartArea = "ChartAreaProfit";
                profit.BorderWidth = 3;
                profit.ShadowOffset = 2;

                Series profitLong = new Series("SeriesProfitLong");
                profitLong.ChartType = SeriesChartType.Line;
                profitLong.Color = Color.DeepSkyBlue;
                profitLong.LabelForeColor = Color.DeepSkyBlue;
                profitLong.YAxisType = AxisType.Secondary;
                profitLong.ChartArea = "ChartAreaProfit";
                profitLong.BorderWidth = 2;
                profitLong.ShadowOffset = 2;

                Series profitShort = new Series("SeriesProfitShort");
                profitShort.ChartType = SeriesChartType.Line;
                profitShort.Color = Color.DarkOrange;
                profitShort.LabelForeColor = Color.DarkOrange;
                profitShort.YAxisType = AxisType.Secondary;
                profitShort.ChartArea = "ChartAreaProfit";
                profitShort.ShadowOffset = 2;
                profitShort.BorderWidth = 2;

                Series profitBar = new Series("SeriesProfitBar");
                profitBar.ChartType = SeriesChartType.Column;
                profitBar.YAxisType = AxisType.Secondary;
                profitBar.LabelForeColor = Color.White;
                profitBar.ChartArea = "ChartAreaProfitBar";
                profitBar.ShadowOffset = 2;

                Series nullLine = new Series("SeriesNullLine");
                nullLine.ChartType = SeriesChartType.Line;
                nullLine.YAxisType = AxisType.Secondary;
                nullLine.LabelForeColor = Color.White;
                nullLine.ChartArea = "ChartAreaProfit";
                nullLine.ShadowOffset = 0;

                decimal profitSum = 0;
                decimal profitSumLong = 0;
                decimal profitSumShort = 0;
                decimal maxYVal = decimal.MinValue;
                decimal minYval = decimal.MaxValue;

                for (int i = 0; i < positionsAll.Count; i++)
                {
                    decimal curMult = positionsAll[i].MultToJournal;
                    decimal curProfit = positionsAll[i].ProfitPortfolioAbs * (curMult / 100);
                    curProfit = Math.Round(curProfit, 8);

                    profitSum += curProfit;
                    profit.Points.AddXY(i, profitSum);
                    nullLine.Points.AddXY(i, 0);
                    nullLine.Points[nullLine.Points.Count - 1].AxisLabel =
                        positionsAll[i].TimeCreate.ToString(_currentCulture);

                    profitBar.Points.AddXY(i, curProfit);

                    if (positionsAll[i].Direction == Side.Buy)
                    {
                        profitSumLong += curProfit;
                    }
                    else
                    {
                        profitSumShort += curProfit;
                    }

                    if (profitSum > maxYVal) maxYVal = profitSum;
                    if (profitSumLong > maxYVal) maxYVal = profitSumLong;
                    if (profitSumShort > maxYVal) maxYVal = profitSumShort;
                    if (profitSum < minYval) minYval = profitSum;
                    if (profitSumLong < minYval) minYval = profitSumLong;
                    if (profitSumShort < minYval) minYval = profitSumShort;

                    profitLong.Points.AddXY(i, profitSumLong);
                    profitShort.Points.AddXY(i, profitSumShort);

                    if (positionsAll[i].State != PositionStateType.Done)
                    {
                        profitBar.Points[profitBar.Points.Count - 1].Color = Color.BlueViolet;
                    }
                    else if (curProfit > 0)
                    {
                        profitBar.Points[profitBar.Points.Count - 1].Color = Color.Gainsboro;
                    }
                    else
                    {
                        profitBar.Points[profitBar.Points.Count - 1].Color = Color.DarkRed;
                    }
                }

                _chartEquity.Series.Add(profit);
                _chartEquity.Series.Add(profitLong);
                _chartEquity.Series.Add(profitShort);
                _chartEquity.Series.Add(profitBar);
                _chartEquity.Series.Add(nullLine);

                if (minYval != decimal.MaxValue &&
                    maxYVal != decimal.MinValue &&
                    minYval != maxYVal)
                {
                    decimal chartHeigh = maxYVal - minYval;
                    maxYVal = maxYVal + chartHeigh * 0.05m;
                    minYval = minYval - chartHeigh * 0.05m;
                    _chartEquity.ChartAreas[0].AxisY2.Maximum = (double)maxYVal;
                    _chartEquity.ChartAreas[0].AxisY2.Minimum = (double)minYval;
                }
            }
            catch (Exception error)
            {
                System.Windows.MessageBox.Show(error.ToString());
            }
        }

        #endregion

        #region Positions grid

        private void CreatePositionsGrid()
        {
            try
            {
                _gridPositions = DataGridFactory.GetDataGridView(
                    DataGridViewSelectionMode.FullRowSelect,
                    DataGridViewAutoSizeRowsMode.None);

                _gridPositions.AllowUserToResizeRows = false;

                DataGridViewTextBoxCell cell0 = new DataGridViewTextBoxCell();
                cell0.Style = _gridPositions.DefaultCellStyle;

                HostPositions.Child = _gridPositions;
                HostPositions.Child.Show();

                // Columns: #, Direction, Security, Entry Price, Exit Price, Volume, PnL, PnL %, Entry Time, Exit Time

                DataGridViewColumn col = new DataGridViewColumn();
                col.CellTemplate = cell0;
                col.HeaderText = "#";
                col.ReadOnly = true;
                col.Width = 50;
                _gridPositions.Columns.Add(col);

                col = new DataGridViewColumn();
                col.CellTemplate = cell0;
                col.HeaderText = "Direction";
                col.ReadOnly = true;
                col.Width = 60;
                _gridPositions.Columns.Add(col);

                col = new DataGridViewColumn();
                col.CellTemplate = cell0;
                col.HeaderText = "Security";
                col.ReadOnly = true;
                col.Width = 100;
                _gridPositions.Columns.Add(col);

                col = new DataGridViewColumn();
                col.CellTemplate = cell0;
                col.HeaderText = "Entry";
                col.ReadOnly = true;
                col.Width = 80;
                _gridPositions.Columns.Add(col);

                col = new DataGridViewColumn();
                col.CellTemplate = cell0;
                col.HeaderText = "Exit";
                col.ReadOnly = true;
                col.Width = 80;
                _gridPositions.Columns.Add(col);

                col = new DataGridViewColumn();
                col.CellTemplate = cell0;
                col.HeaderText = "Volume";
                col.ReadOnly = true;
                col.Width = 65;
                _gridPositions.Columns.Add(col);

                col = new DataGridViewColumn();
                col.CellTemplate = cell0;
                col.HeaderText = "PnL";
                col.ReadOnly = true;
                col.Width = 80;
                _gridPositions.Columns.Add(col);

                col = new DataGridViewColumn();
                col.CellTemplate = cell0;
                col.HeaderText = "PnL %";
                col.ReadOnly = true;
                col.Width = 65;
                _gridPositions.Columns.Add(col);

                col = new DataGridViewColumn();
                col.CellTemplate = cell0;
                col.HeaderText = "Open Time";
                col.ReadOnly = true;
                col.AutoSizeMode = DataGridViewAutoSizeColumnMode.Fill;
                _gridPositions.Columns.Add(col);

                col = new DataGridViewColumn();
                col.CellTemplate = cell0;
                col.HeaderText = "Close Time";
                col.ReadOnly = true;
                col.AutoSizeMode = DataGridViewAutoSizeColumnMode.Fill;
                _gridPositions.Columns.Add(col);
            }
            catch (Exception error)
            {
                System.Windows.MessageBox.Show(error.ToString());
            }
        }

        private void PaintPositionsGrid(List<Position> positions)
        {
            try
            {
                if (_gridPositions == null)
                {
                    CreatePositionsGrid();
                }

                _gridPositions.Rows.Clear();

                if (positions == null || positions.Count == 0)
                {
                    return;
                }

                for (int i = positions.Count - 1; i >= 0; i--)
                {
                    Position pos = positions[i];

                    DataGridViewRow row = new DataGridViewRow();

                    row.Cells.Add(new DataGridViewTextBoxCell { Value = pos.Number });
                    row.Cells.Add(new DataGridViewTextBoxCell { Value = pos.Direction.ToString() });
                    row.Cells.Add(new DataGridViewTextBoxCell { Value = pos.SecurityName });
                    row.Cells.Add(new DataGridViewTextBoxCell { Value = pos.EntryPrice.ToString(_currentCulture) });
                    row.Cells.Add(new DataGridViewTextBoxCell { Value = pos.ClosePrice.ToString(_currentCulture) });
                    row.Cells.Add(new DataGridViewTextBoxCell { Value = pos.MaxVolume.ToString(_currentCulture) });
                    row.Cells.Add(new DataGridViewTextBoxCell { Value = pos.ProfitOperationAbs.ToString(_currentCulture) });
                    row.Cells.Add(new DataGridViewTextBoxCell { Value = Math.Round(pos.ProfitOperationPercent, 2).ToString(_currentCulture) });
                    row.Cells.Add(new DataGridViewTextBoxCell { Value = pos.TimeCreate.ToString(_currentCulture) });
                    row.Cells.Add(new DataGridViewTextBoxCell { Value = pos.TimeClose.ToString(_currentCulture) });

                    _gridPositions.Rows.Add(row);

                    // Color profitable/losing rows
                    if (pos.ProfitOperationPercent > 0)
                    {
                        _gridPositions.Rows[_gridPositions.Rows.Count - 1].DefaultCellStyle.ForeColor = Color.LimeGreen;
                    }
                    else if (pos.ProfitOperationPercent < 0)
                    {
                        _gridPositions.Rows[_gridPositions.Rows.Count - 1].DefaultCellStyle.ForeColor = Color.IndianRed;
                    }
                }
            }
            catch (Exception error)
            {
                System.Windows.MessageBox.Show(error.ToString());
            }
        }

        #endregion
    }
}
